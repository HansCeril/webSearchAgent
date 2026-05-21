# Articles scientifiques — Base de connaissances MedAI

Ce dossier contient les articles médicaux scientifiques utilisés pour alimenter le RAG (Retrieval-Augmented Generation) de l'agent de diagnostic IA.

## Structure

```
data/articles/
├── hematology/          — Hématologie (NFS, anémies, coagulation…)
├── hepatology/          — Hépatologie (bilans hépatiques, cirrhose…)
├── endocrinology/       — Endocrinologie (thyroïde, diabète…)
├── nephrology/          — Néphrologie (IRC, ionogramme…)
├── oncology/            — Oncologie (marqueurs tumoraux…)
├── cardiology/          — Cardiologie (lipides, troponine…)
├── neurology/           — Neurologie
└── general/             — Médecine générale
```

## Formats supportés

### Format JSON (recommandé)

```json
{
  "title": "Titre de l'article",
  "content": "Texte complet de l'article…",
  "authors": ["Auteur A", "Auteur B"],
  "journal": "Nom du journal",
  "year": 2024,
  "doi": "10.xxxx/yyyy",
  "category": "hematology"
}
```

### Format PDF

Déposez simplement le fichier `.pdf` dans le bon sous-dossier.
Le texte sera extrait automatiquement par pypdf.

Vous pouvez optionnellement ajouter un fichier de métadonnées `<nom_du_fichier>.meta.json` :

```json
{
  "title": "Titre de l'article",
  "authors": ["Auteur A"],
  "journal": "Nom du journal",
  "year": 2024,
  "doi": "10.xxxx/yyyy"
}
```

## Indexation

Pour indexer tous les articles de ce dossier dans Qdrant + PostgreSQL :

```bash
uv run python scripts/index_articles_from_disk.py
```

Ce script :
1. Scanne récursivement tous les fichiers `.json` et `.pdf`
2. Extrait le texte des PDFs avec pypdf
3. Les chunk, les embed et les indexe dans Qdrant
4. Enregistre les métadonnées dans PostgreSQL

> **Conseil** : Relancez le script à chaque ajout d'articles. Les articles déjà indexés avec le même titre sont ignorés.
