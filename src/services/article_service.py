from uuid import UUID
from src.models.article import MedicalArticle, ArticleCreate
from src.storage.repository import JsonRepository
from src.rag.indexer import index_article, delete_article_chunks

_repo: JsonRepository[MedicalArticle] | None = None


def get_repo() -> JsonRepository[MedicalArticle]:
    global _repo
    if _repo is None:
        _repo = JsonRepository(MedicalArticle, "articles")
    return _repo


def create_and_index_article(data: ArticleCreate) -> MedicalArticle:
    article = MedicalArticle(**data.model_dump())

    metadata = {
        "authors": data.authors,
        "journal": data.journal,
        "year": data.year,
        "doi": data.doi,
        "category": data.category,
    }
    chunk_ids = index_article(
        article_id=str(article.id),
        title=data.title,
        content=data.content,
        metadata=metadata,
    )
    article.chunk_ids = chunk_ids
    return get_repo().save(article)


def get_article(article_id: UUID) -> MedicalArticle | None:
    return get_repo().get(article_id)


def list_articles() -> list[MedicalArticle]:
    return get_repo().list()


def delete_article(article_id: UUID) -> bool:
    article = get_repo().get(article_id)
    if not article:
        return False
    if article.chunk_ids:
        delete_article_chunks(article.chunk_ids)
    return get_repo().delete(article_id)
