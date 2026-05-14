# MedAI Backend

AI-powered medical diagnosis backend. Users submit biological/laboratory analysis results; the system uses an agentic LLM (Claude) grounded in scientific medical literature (stored in Qdrant Cloud) to generate differential diagnoses.

## Architecture

```
POST /analyses   →   BiologicalAnalysis stored
POST /diagnoses/analysis/{id}
        │
        ▼
  MedicalDiagnosisAgent (Claude + Tool Use)
        │
        ├── search_medical_literature(query) → Qdrant Cloud
        │         (RAG over indexed medical articles)
        │
        └── generate_diagnosis_report(...)
                 → DiagnosisReport (structured JSON)
```

## Stack

- **FastAPI** — HTTP API
- **Claude (Anthropic)** — Agentic LLM with tool use
- **Qdrant Cloud** — Vector DB for medical article embeddings
- **sentence-transformers** — Text embeddings (`all-mpnet-base-v2`, 768 dims)
- **Python 3.12+**

## Setup

```bash
pip install -r requirements.txt
cp .env.example .env
# Edit .env with your API keys
```

## Environment Variables

```
ANTHROPIC_API_KEY=...
QDRANT_URL=https://your-cluster.qdrant.io
QDRANT_API_KEY=...
```

## Running

```bash
uvicorn main:app --reload
```

API docs available at http://localhost:8000/docs

## Seed Medical Articles

```bash
python scripts/seed_articles.py
```

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| POST | `/patients` | Create patient |
| GET | `/patients` | List patients |
| GET | `/patients/{id}` | Get patient |
| POST | `/analyses` | Submit analysis results |
| GET | `/analyses/patient/{id}` | Patient analyses |
| POST | `/diagnoses/analysis/{id}` | Run AI diagnosis |
| GET | `/diagnoses/{id}` | Get diagnosis report |
| POST | `/articles` | Index medical article (JSON) |
| POST | `/articles/upload` | Upload PDF article |
| GET | `/health` | Health check |

## Disclaimer

This system is for research and educational purposes only. Not for clinical use. Always consult qualified healthcare professionals for medical decisions.
