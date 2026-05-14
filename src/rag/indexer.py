import uuid
from qdrant_client.models import PointStruct
from src.core.config import get_settings
from src.core.embedder import embed_texts
from src.rag.qdrant_store import get_qdrant_client, ensure_collection


def _chunk_text(text: str, chunk_size: int = 800, overlap: int = 150) -> list[str]:
    words = text.split()
    chunks = []
    start = 0
    while start < len(words):
        end = min(start + chunk_size, len(words))
        chunks.append(" ".join(words[start:end]))
        start += chunk_size - overlap
    return chunks


def index_article(
    article_id: str,
    title: str,
    content: str,
    metadata: dict,
) -> list[str]:
    settings = get_settings()
    ensure_collection()

    chunks = _chunk_text(content)
    if not chunks:
        return []

    vectors = embed_texts(chunks)
    chunk_ids = []

    points = []
    for i, (chunk, vector) in enumerate(zip(chunks, vectors)):
        chunk_id = str(uuid.uuid4())
        chunk_ids.append(chunk_id)
        points.append(
            PointStruct(
                id=chunk_id,
                vector=vector,
                payload={
                    "article_id": article_id,
                    "title": title,
                    "chunk_index": i,
                    "content": chunk,
                    **metadata,
                },
            )
        )

    client = get_qdrant_client()
    client.upsert(collection_name=settings.qdrant_articles_collection, points=points)
    return chunk_ids


def delete_article_chunks(chunk_ids: list[str]) -> None:
    settings = get_settings()
    client = get_qdrant_client()
    client.delete(
        collection_name=settings.qdrant_articles_collection,
        points_selector=chunk_ids,
    )
