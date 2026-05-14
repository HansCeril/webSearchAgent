from src.core.config import get_settings
from src.core.embedder import embed_text
from src.rag.qdrant_store import get_qdrant_client


def search_medical_literature(query: str, n_results: int = 5) -> list[dict]:
    settings = get_settings()
    client = get_qdrant_client()

    vector = embed_text(query)
    results = client.search(
        collection_name=settings.qdrant_articles_collection,
        query_vector=vector,
        limit=n_results,
        with_payload=True,
    )

    return [
        {
            "score": round(hit.score, 4),
            "title": hit.payload.get("title", ""),
            "content": hit.payload.get("content", ""),
            "authors": hit.payload.get("authors", []),
            "journal": hit.payload.get("journal", ""),
            "year": hit.payload.get("year"),
            "doi": hit.payload.get("doi", ""),
        }
        for hit in results
    ]
