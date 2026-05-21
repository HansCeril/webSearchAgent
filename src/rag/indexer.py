import uuid
from qdrant_client.models import PointStruct
from langchain_text_splitters import RecursiveCharacterTextSplitter
from src.core.config import get_settings
from src.core.embedder import embed_texts
from src.rag.qdrant_store import get_qdrant_client, ensure_collection

_splitter = RecursiveCharacterTextSplitter(
    chunk_size=3000,
    chunk_overlap=300,
    length_function=len,
    separators=["\n\n", "\n", ". ", " ", ""],
)


def _chunk_text(text: str) -> list[str]:
    return _splitter.split_text(text)


def index_article(
    article_id: str,
    title: str,
    content: str,
    metadata: dict,
) -> list[str]:
    """Split an article into chunks, embed them, and upsert into Qdrant.

    Uses :data:`_splitter` (``RecursiveCharacterTextSplitter``, 3000 chars,
    300 overlap) to preserve paragraph and sentence boundaries.  Each chunk
    is stored as an independent Qdrant point with a random UUID so individual
    chunks can be deleted without affecting sibling chunks.

    Args:
        article_id: Identifier of the parent article (stored in payload).
        title: Article title, stored in every chunk's payload.
        content: Full article text to split and embed.
        metadata: Additional key/value pairs merged into each chunk's payload
                  (e.g. ``authors``, ``journal``, ``year``, ``doi``).

    Returns:
        List of Qdrant point UUIDs for the upserted chunks.  Returns an empty
        list if ``content`` produces no chunks after splitting.
    """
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
    """Delete a set of Qdrant points by their chunk UUIDs.

    Args:
        chunk_ids: List of point UUIDs returned by :func:`index_article`.
    """
    settings = get_settings()
    client = get_qdrant_client()
    client.delete(
        collection_name=settings.qdrant_articles_collection,
        points_selector=chunk_ids,
    )
