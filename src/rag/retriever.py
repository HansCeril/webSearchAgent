from langchain_core.tools import tool

from src.core.config import get_settings
from src.core.embedder import embed_text
from src.rag.qdrant_store import get_qdrant_client


@tool
def search_medical_literature(query: str, n_results: int = 5) -> list[dict]:
    """Search the Qdrant vector store for scientific medical articles.

    Embeds *query* with the configured sentence-transformer model and performs
    an approximate-nearest-neighbour search in the Qdrant articles collection.
    Results are ranked by cosine similarity and filtered by the caller.

    This tool is registered as a LangChain tool so it can be bound to any
    LangGraph agent that supports tool calling, while remaining directly
    invocable via ``search_medical_literature.invoke({...})``.

    Args:
        query: A natural-language or PubMed-style string describing the
               clinical topic, biomarker combination, or diagnostic question.
               Example: ``"elevated ferritin iron overload hemochromatosis"``.
        n_results: Maximum number of chunks to return. Defaults to 5.

    Returns:
        A list of result dicts ordered by descending similarity score.
        Each dict contains:
            - ``score`` (float): cosine similarity in [0, 1].
            - ``title`` (str): article title.
            - ``content`` (str): text chunk from the article.
            - ``authors`` (list[str]): author list.
            - ``journal`` (str): journal name.
            - ``year`` (int | None): publication year.
            - ``doi`` (str): DOI identifier.
    """
    settings = get_settings()
    client = get_qdrant_client()

    vector = embed_text(query)
    response = client.query_points(
        collection_name=settings.qdrant_articles_collection,
        query=vector,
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
        for hit in response.points
    ]
