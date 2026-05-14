from datetime import datetime
from uuid import UUID, uuid4
from pydantic import BaseModel, Field


class ArticleCreate(BaseModel):
    title: str
    content: str
    authors: list[str] = Field(default_factory=list)
    journal: str | None = None
    year: int | None = None
    doi: str | None = None
    category: str = "general"


class MedicalArticle(ArticleCreate):
    id: UUID = Field(default_factory=uuid4)
    created_at: datetime = Field(default_factory=datetime.utcnow)
    chunk_ids: list[str] = Field(default_factory=list)

    model_config = {"from_attributes": True}
