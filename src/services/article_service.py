from uuid import UUID
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from src.models.article import MedicalArticle, ArticleCreate
from src.storage.db_models import ArticleTable
from src.rag.indexer import index_article, delete_article_chunks


def _to_model(row: ArticleTable) -> MedicalArticle:
    return MedicalArticle.model_validate(row, from_attributes=True)


async def create_and_index_article(db: AsyncSession, data: ArticleCreate) -> MedicalArticle:
    payload = data.model_dump(mode="json")
    row = ArticleTable(**payload)
    db.add(row)
    await db.flush()  # get the UUID before indexing

    metadata = {
        "authors": data.authors,
        "journal": data.journal,
        "year": data.year,
        "doi": data.doi,
        "category": data.category,
    }
    chunk_ids = index_article(
        article_id=str(row.id),
        title=data.title,
        content=data.content,
        metadata=metadata,
    )
    row.chunk_ids = chunk_ids
    await db.commit()
    await db.refresh(row)
    return _to_model(row)


async def get_article(db: AsyncSession, article_id: UUID) -> MedicalArticle | None:
    row = await db.get(ArticleTable, article_id)
    return _to_model(row) if row else None


async def list_articles(db: AsyncSession) -> list[MedicalArticle]:
    result = await db.execute(select(ArticleTable).order_by(ArticleTable.created_at.desc()))
    return [_to_model(r) for r in result.scalars().all()]


async def delete_article(db: AsyncSession, article_id: UUID) -> bool:
    row = await db.get(ArticleTable, article_id)
    if not row:
        return False
    if row.chunk_ids:
        delete_article_chunks(row.chunk_ids)
    await db.delete(row)
    await db.commit()
    return True
