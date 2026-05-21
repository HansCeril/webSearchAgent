# MedAI Backend

Backend IA agentique d'analyse médicale. Les utilisateurs soumettent leurs résultats d'analyses biologiques ; le système utilise Claude (Anthropic) comme agent LLM, enrichi par une base de connaissances d'articles scientifiques médicaux stockés dans Qdrant Cloud, pour générer des diagnostics différentiels structurés.

> **Avertissement** : Ce système est destiné à des fins de recherche et d'éducation uniquement. Il ne constitue pas un avis médical. Consultez toujours un professionnel de santé qualifié pour tout diagnostic ou décision thérapeutique.

---

## Architecture

Le pipeline de diagnostic suit un **graphe LangGraph** structuré en quatre nœuds avec une boucle de récupération adaptative.

```
Client
  │
  ▼
POST /diagnoses/analysis/{id}
  │
  ▼
┌─────────────────────────────────────────────────────────────┐
│                  Pipeline LangGraph (RAG)                   │
│                                                             │
│   START                                                     │
│     │                                                       │
│     ▼                                                       │
│  ┌──────────────────┐                                       │
│  │ generate_queries │ ◄──────────────────────────┐          │
│  │ Claude → 3 req.  │                            │          │
│  └────────┬─────────┘                            │          │
│           │                                      │          │
│           ▼                                      │          │
│  ┌──────────────────┐                            │          │
│  │    retrieve      │                            │          │
│  │  Qdrant search   │                            │          │
│  │  dédup + score   │                            │          │
│  └────────┬─────────┘                            │          │
│           │                                      │          │
│           ▼                                 search_more     │
│  ┌──────────────────┐   < 2 docs pertinents      │          │
│  │   grade_docs     │ ───────────────────────────┘          │
│  │  Claude filtre   │                                       │
│  │  (1 seul appel)  │                                       │
│  └────────┬─────────┘                                       │
│           │ ≥ 2 docs  OU  2 itérations max                  │
│           ▼                                                 │
│  ┌──────────────────┐                                       │
│  │ generate_report  │                                       │
│  │  Claude + RAG    │                                       │
│  │  → JSON structuré│                                       │
│  └────────┬─────────┘                                       │
│           │                                                 │
│          END                                                │
└─────────────────────────────────────────────────────────────┘
  │
  ▼
DiagnosisReport → PostgreSQL (table diagnoses)
```

### Rôle de chaque nœud

| Nœud | Rôle | Entrée → Sortie |
|------|------|-----------------|
| `generate_queries` | Claude produit 3 requêtes PubMed-style à partir des valeurs anormales | résultats anormaux → 3 chaînes de recherche |
| `retrieve` | Recherche vectorielle dans Qdrant, déduplication par titre, filtre score > 0.30 | requêtes → chunks bruts |
| `grade_docs` | Claude évalue la pertinence clinique en **un seul appel** (batch) | chunks bruts → indices pertinents |
| `generate_report` | Claude synthétise les preuves et génère le rapport JSON final | chunks pertinents + contexte patient → `DiagnosisReport` |

**Condition de boucle :** après `grade_docs`, le graphe retourne vers `generate_queries` si moins de 2 documents pertinents ont été collectés **et** que le compteur d'itérations est inférieur à 2.  Passé ce seuil, `generate_report` est toujours appelé.

### search_medical_literature — outil LangChain

La recherche vectorielle est exposée via le décorateur `@tool` de LangChain Core, ce qui la rend utilisable :

- **directement** dans le nœud `retrieve` via `.invoke({"query": ..., "n_results": 4})`
- **par n'importe quel agent LangGraph** via tool calling si l'architecture évolue vers un agent ReAct

## Stack technique

| Composant | Technologie |
|-----------|-------------|
| API | FastAPI + Python 3.14 |
| Orchestration IA | LangGraph (graphe d'état compilé) |
| LLM | Claude (Anthropic SDK, modèle configurable) |
| Outil RAG | `@tool` LangChain Core — `search_medical_literature` |
| Base vectorielle | Qdrant Cloud |
| Embeddings | sentence-transformers `all-mpnet-base-v2` (768 dims) |
| Chunking | LangChain `RecursiveCharacterTextSplitter` (3000 chars, 300 overlap) |
| Base de données | PostgreSQL 16 + SQLModel + asyncpg |
| Gestionnaire de paquets | uv |

---

## Installation

### Prérequis

- Python 3.14+
- [uv](https://docs.astral.sh/uv/)
- PostgreSQL 16+ (ou Docker)
- Compte [Anthropic](https://console.anthropic.com) et [Qdrant Cloud](https://cloud.qdrant.io)

### 1. Cloner et installer les dépendances

```bash
git clone <repo>
cd webSearchAgent
uv sync
```

### 2. Configurer les variables d'environnement

Éditer le fichier `.env` :

```env
# Anthropic
ANTHROPIC_API_KEY=sk-ant-...
CLAUDE_MODEL=claude-sonnet-4-6

# Qdrant Cloud
QDRANT_URL=https://<cluster-id>.qdrant.io
QDRANT_API_KEY=<votre-clé-qdrant>
QDRANT_ARTICLES_COLLECTION=medical_articles

# PostgreSQL
DATABASE_URL=postgresql+asyncpg://postgres:postgres@localhost:5432/medai

# App
APP_NAME=MedAI Backend
DEBUG=false
DATA_DIR=data
```

### 3. Démarrer la base de données

**Avec Docker (recommandé) :**

```bash
docker-compose up -d postgres
```

**Sans Docker :** créer manuellement la base `medai` dans votre instance PostgreSQL.

Les tables sont créées automatiquement au démarrage de l'application.

### 4. Lancer l'application

```bash
uv run uvicorn main:app --reload
```

L'API est disponible sur :
- **Documentation interactive** → http://localhost:8000/docs
- **Health check** → http://localhost:8000/health

### 5. (Optionnel) Indexer des articles médicaux de base

```bash
uv run python scripts/seed_articles.py
```

Indexe 5 articles scientifiques de référence dans Qdrant (hématologie, hépatologie, endocrinologie, néphrologie, oncologie) pour alimenter le RAG dès le départ.

---

## Manuel d'utilisation

### Flux de travail complet

```
1. Créer un patient          POST /patients
2. Soumettre une analyse     POST /analyses
3. Lancer le diagnostic IA   POST /diagnoses/analysis/{analysis_id}
4. Consulter le rapport      GET  /diagnoses/{diagnosis_id}
```

---

### Patients

#### Créer un patient

```http
POST /patients
Content-Type: application/json
```

```json
{
  "first_name": "Marie",
  "last_name": "Dupont",
  "date_of_birth": "1978-04-22",
  "gender": "F",
  "email": "marie.dupont@email.com",
  "phone": "+33612345678",
  "medical_history": ["hypertension", "diabète type 2"],
  "current_medications": ["metformine 1g", "amlodipine 5mg"]
}
```

**Réponse `201` :**
```json
{
  "id": "a1b2c3d4-...",
  "first_name": "Marie",
  "last_name": "Dupont",
  "date_of_birth": "1978-04-22",
  "gender": "F",
  "email": "marie.dupont@email.com",
  "phone": "+33612345678",
  "medical_history": ["hypertension", "diabète type 2"],
  "current_medications": ["metformine 1g", "amlodipine 5mg"],
  "created_at": "2026-05-15T10:00:00"
}
```

#### Lister tous les patients

```http
GET /patients
```

#### Récupérer un patient

```http
GET /patients/{patient_id}
```

#### Supprimer un patient

```http
DELETE /patients/{patient_id}
```

---

### Analyses biologiques

#### Types d'analyses disponibles

| Valeur | Description |
|--------|-------------|
| `blood_count` | Numération formule sanguine (NFS) |
| `metabolic_panel` | Bilan métabolique (glucose, urée, créatinine) |
| `liver_function` | Bilan hépatique (ALAT, ASAT, GGT, bilirubine) |
| `lipid_panel` | Bilan lipidique (cholestérol, LDL, HDL, triglycérides) |
| `thyroid` | Bilan thyroïdien (TSH, FT3, FT4) |
| `tumor_markers` | Marqueurs tumoraux (PSA, CA-125, CEA, AFP) |
| `inflammatory_markers` | Marqueurs inflammatoires (CRP, VS, ferritine) |
| `coagulation` | Hémostase (TP, INR, TCA, fibrinogène) |
| `electrolytes` | Ionogramme (Na, K, Cl, Ca, Mg) |
| `hormones` | Dosages hormonaux |
| `urine_analysis` | Analyse d'urine |
| `custom` | Autre / personnalisé |

#### Statuts des résultats

| Valeur | Signification |
|--------|--------------|
| `normal` | Dans les valeurs de référence |
| `high` | Au-dessus des valeurs de référence |
| `low` | En-dessous des valeurs de référence |
| `critical_high` | Valeur critique haute (urgence) |
| `critical_low` | Valeur critique basse (urgence) |
| `abnormal` | Anormal sans direction précisée |

#### Soumettre une analyse

```http
POST /analyses
Content-Type: application/json
```

**Exemple — NFS avec anémie microcytaire :**

```json
{
  "patient_id": "a1b2c3d4-...",
  "analysis_type": "blood_count",
  "laboratory": "Laboratoire Central",
  "collection_date": "2026-05-15",
  "clinical_notes": "Fatigue persistante depuis 3 mois, pâleur",
  "results": [
    {
      "name": "Hémoglobine",
      "value": 9.2,
      "unit": "g/dL",
      "reference_min": 12.0,
      "reference_max": 16.0,
      "status": "low"
    },
    {
      "name": "VGM (MCV)",
      "value": 68,
      "unit": "fL",
      "reference_min": 80,
      "reference_max": 100,
      "status": "low"
    },
    {
      "name": "TCMH (MCH)",
      "value": 22,
      "unit": "pg",
      "reference_min": 27,
      "reference_max": 33,
      "status": "low"
    },
    {
      "name": "Ferritine",
      "value": 5,
      "unit": "µg/L",
      "reference_min": 12,
      "reference_max": 150,
      "status": "low"
    },
    {
      "name": "Leucocytes",
      "value": 6.8,
      "unit": "G/L",
      "reference_min": 4.0,
      "reference_max": 10.0,
      "status": "normal"
    },
    {
      "name": "Plaquettes",
      "value": 320,
      "unit": "G/L",
      "reference_min": 150,
      "reference_max": 400,
      "status": "normal"
    }
  ]
}
```

**Exemple — Bilan hépatique perturbé :**

```json
{
  "patient_id": "a1b2c3d4-...",
  "analysis_type": "liver_function",
  "results": [
    {"name": "ALAT", "value": 145, "unit": "UI/L", "reference_max": 40, "status": "high"},
    {"name": "ASAT", "value": 98, "unit": "UI/L", "reference_max": 40, "status": "high"},
    {"name": "GGT", "value": 210, "unit": "UI/L", "reference_max": 32, "status": "high"},
    {"name": "Bilirubine totale", "value": 28, "unit": "µmol/L", "reference_max": 20, "status": "high"},
    {"name": "Albumine", "value": 38, "unit": "g/L", "reference_min": 35, "reference_max": 50, "status": "normal"}
  ]
}
```

#### Lister les analyses d'un patient

```http
GET /analyses/patient/{patient_id}
```

#### Récupérer une analyse

```http
GET /analyses/{analysis_id}
```

---

### Diagnostic IA

#### Lancer un diagnostic

Déclenche le pipeline LangGraph qui :
1. Génère des requêtes de recherche ciblées à partir des valeurs anormales (Claude)
2. Recherche les articles pertinents dans Qdrant (RAG vectoriel)
3. Filtre les résultats par pertinence clinique en un seul appel Claude (batch grading)
4. Génère un rapport de diagnostic différentiel structuré (Claude + littérature récupérée)

```http
POST /diagnoses/analysis/{analysis_id}
```

**Réponse `201` — rapport de diagnostic :**

```json
{
  "id": "d4e5f6g7-...",
  "patient_id": "a1b2c3d4-...",
  "analysis_id": "b2c3d4e5-...",
  "severity": "urgent",
  "key_findings": [
    "Hémoglobine basse à 9.2 g/dL (anémie modérée)",
    "VGM bas à 68 fL (microcytose)",
    "Ferritine effondrée à 5 µg/L (carence martiale sévère)"
  ],
  "differential_diagnoses": [
    {
      "condition": "Anémie ferriprive",
      "icd_code": "D50.9",
      "probability": "high",
      "supporting_findings": [
        "Ferritine < 12 µg/L (critère diagnostique)",
        "Microcytose (VGM 68 fL)",
        "Hypochromie (TCMH 22 pg)"
      ],
      "evidence_summary": "La combinaison ferritine effondrée + anémie microcytaire hypochrome est pathognomonique d'une carence martiale selon les critères OMS et les guidelines EHA 2023."
    },
    {
      "condition": "Syndrome inflammatoire chronique avec anémie",
      "icd_code": "D63.8",
      "probability": "low",
      "supporting_findings": ["Anémie microcytaire"],
      "evidence_summary": "Moins probable en l'absence d'élévation de la CRP et avec une ferritine effondrée (dans l'anémie des maladies chroniques la ferritine est normale ou élevée)."
    }
  ],
  "recommendations": [
    "Supplémentation en fer par voie orale : sulfate ferreux 80-100 mg/j pendant 3-6 mois",
    "Rechercher la cause de la carence : endoscopie digestive haute et basse si >50 ans ou saignement inexpliqué",
    "Contrôle NFS + ferritine à 4 semaines pour vérifier la réponse thérapeutique",
    "Consultation hématologue si absence de réponse à 6 semaines"
  ],
  "references": [
    "Camaschella C. Iron-Deficiency Anemia. NEJM 2019",
    "Cappellini MD et al. Iron deficiency anaemia revisited. J Intern Med 2020"
  ],
  "disclaimer": "Ce rapport généré par IA est fourni à titre informatif uniquement et ne constitue pas un avis médical. Consultez toujours un professionnel de santé qualifié.",
  "created_at": "2026-05-15T10:05:00"
}
```

#### Niveaux de sévérité

| Valeur | Signification | Action |
|--------|--------------|--------|
| `routine` | Suivi ambulatoire | Consultation dans les semaines à venir |
| `urgent` | Prise en charge rapide | Consultation dans les 24-48h |
| `emergency` | Urgence vitale | Admission immédiate aux urgences |

#### Récupérer un rapport de diagnostic

```http
GET /diagnoses/{diagnosis_id}
```

#### Historique des diagnostics d'un patient

```http
GET /diagnoses/patient/{patient_id}
```

#### Diagnostics liés à une analyse

```http
GET /diagnoses/analysis/{analysis_id}/reports
```

---

### Articles médicaux (base de connaissances)

Les articles indexés alimentent le RAG utilisé par l'agent lors du diagnostic.

#### Indexer un article (texte brut)

```http
POST /articles
Content-Type: application/json
```

```json
{
  "title": "Diagnostic de l'hypothyroïdie : recommandations HAS 2022",
  "content": "L'hypothyroïdie primaire se définit par une TSH élevée...",
  "authors": ["Dupont J", "Martin A"],
  "journal": "Annales d'Endocrinologie",
  "year": 2022,
  "doi": "10.1016/j.ando.2022.01.001",
  "category": "endocrinology"
}
```

#### Uploader un article PDF

```http
POST /articles/upload
Content-Type: multipart/form-data

file=<fichier.pdf>
title=Titre de l'article
authors=Auteur A, Auteur B
journal=Nom du journal
year=2024
doi=10.xxxx/yyyy
category=cardiology
```

Exemple avec `curl` :

```bash
curl -X POST http://localhost:8000/articles/upload \
  -F "file=@article.pdf" \
  -F "title=Diagnostic de l'insuffisance rénale chronique" \
  -F "authors=Martin J, Durand P" \
  -F "journal=Nephrologie & Thérapeutique" \
  -F "year=2023" \
  -F "category=nephrology"
```

#### Catégories d'articles recommandées

`hematology` · `hepatology` · `endocrinology` · `nephrology` · `oncology` · `cardiology` · `neurology` · `infectiology` · `rheumatology` · `general`

#### Lister les articles indexés

```http
GET /articles
```

#### Supprimer un article

Supprime l'article de PostgreSQL **et** ses vecteurs de Qdrant.

```http
DELETE /articles/{article_id}
```

---

## Référence des endpoints

| Méthode | Endpoint | Description |
|---------|----------|-------------|
| `GET` | `/health` | Statut de l'application |
| `POST` | `/patients` | Créer un patient |
| `GET` | `/patients` | Lister les patients |
| `GET` | `/patients/{id}` | Récupérer un patient |
| `DELETE` | `/patients/{id}` | Supprimer un patient |
| `POST` | `/analyses` | Soumettre une analyse |
| `GET` | `/analyses` | Lister toutes les analyses |
| `GET` | `/analyses/{id}` | Récupérer une analyse |
| `GET` | `/analyses/patient/{id}` | Analyses d'un patient |
| `POST` | `/diagnoses/analysis/{id}` | Lancer le diagnostic IA |
| `GET` | `/diagnoses/{id}` | Récupérer un rapport |
| `GET` | `/diagnoses/patient/{id}` | Rapports d'un patient |
| `GET` | `/diagnoses/analysis/{id}/reports` | Rapports liés à une analyse |
| `POST` | `/articles` | Indexer un article (JSON) |
| `POST` | `/articles/upload` | Indexer un article (PDF) |
| `GET` | `/articles` | Lister les articles |
| `GET` | `/articles/{id}` | Récupérer un article |
| `DELETE` | `/articles/{id}` | Supprimer un article |

La documentation Swagger complète est disponible sur http://localhost:8000/docs.

---

## Connexion pgAdmin à la base de données

Pour inspecter les données directement via pgAdmin :

1. Assurez-vous que les conteneurs Docker sont démarrés : `docker-compose up -d`
2. Dans pgAdmin, faire un clic droit sur **Servers** → **Register** → **Server...**
3. Onglet **General** : donner un nom au serveur (ex. `MedAI Local`)
4. Onglet **Connection** : renseigner les champs suivants :

| Champ | Valeur |
|-------|--------|
| Host | `localhost` |
| Port | `5432` |
| Database | `medai` |
| Username | `postgres` |
| Password | `postgres` |

5. Cliquer sur **Save**

Les tables sont accessibles via : **Servers → MedAI Local → Databases → medai → Schemas → public → Tables**

---

## Déploiement Docker complet

```bash
# Démarrer PostgreSQL + API
docker-compose up -d

# Voir les logs
docker-compose logs -f api

# Arrêter
docker-compose down

# Arrêter et supprimer les données PostgreSQL
docker-compose down -v
```

---

## Structure du projet

```
medai-backend/
├── main.py                        # Point d'entrée FastAPI
├── pyproject.toml                 # Dépendances (uv)
├── docker-compose.yml             # PostgreSQL + API
├── .env                           # Variables d'environnement
│
├── src/
│   ├── core/
│   │   ├── config.py              # Settings (pydantic-settings)
│   │   ├── claude_client.py       # Client Anthropic
│   │   └── embedder.py            # sentence-transformers
│   │
│   ├── models/                    # Schémas Pydantic (API)
│   │   ├── patient.py
│   │   ├── analysis.py
│   │   ├── diagnosis.py
│   │   └── article.py
│   │
│   ├── storage/
│   │   ├── database.py            # Engine async + sessions
│   │   └── db_models.py           # Tables SQLModel (PostgreSQL)
│   │
│   ├── rag/
│   │   ├── qdrant_store.py        # Client Qdrant Cloud
│   │   ├── indexer.py             # Chunking (RecursiveCharacterTextSplitter) + upsert
│   │   ├── retriever.py           # @tool search_medical_literature (LangChain)
│   │   └── graph.py               # Pipeline LangGraph : generate_queries → retrieve → grade_docs → generate_report
│   │
│   ├── agents/
│   │   ├── diagnosis_agent.py     # Adaptateur : invoke graph → DiagnosisReport
│   │   └── prompts.py             # System prompt médical + format_analysis_for_agent
│   │
│   ├── services/                  # Logique métier
│   │   ├── patient_service.py
│   │   ├── analysis_service.py
│   │   ├── diagnosis_service.py
│   │   └── article_service.py
│   │
│   └── api/
│       ├── dependencies.py        # Injection DB + 404
│       └── routes/                # Endpoints FastAPI
│
└── scripts/
    └── seed_articles.py           # Seed articles de référence
```
