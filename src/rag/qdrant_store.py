from functools import lru_cache
from qdrant_client import QdrantClient
from qdrant_client.models import Distance, VectorParams
from src.core.config import get_settings


@lru_cache(maxsize=1)
def get_qdrant_client() -> QdrantClient:
    """Return a cached :class:`QdrantClient` connected to the configured cluster.

    The client is instantiated once per process (``lru_cache(maxsize=1)``) to
    reuse the underlying HTTP connection pool across requests.
    """
    settings = get_settings()
    return QdrantClient(url=settings.qdrant_url, api_key=settings.qdrant_api_key)


def ensure_collection(collection_name: str | None = None) -> None:
    """Create the Qdrant collection if it does not already exist.

    Uses cosine distance and the embedding dimension declared in settings
    (768 for ``all-mpnet-base-v2``).  Safe to call multiple times — it is a
    no-op when the collection is already present.

    Args:
        collection_name: Override the target collection name.  Defaults to
                         ``settings.qdrant_articles_collection``.
    """
    settings = get_settings()
    name = collection_name or settings.qdrant_articles_collection
    client = get_qdrant_client()
    existing = {c.name for c in client.get_collections().collections}
    if name not in existing:
        client.create_collection(
            collection_name=name,
            vectors_config=VectorParams(
                size=settings.embedding_dimension,
                distance=Distance.COSINE,
            ),
        )
