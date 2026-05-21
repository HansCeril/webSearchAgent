import io
from uuid import UUID
from fastapi import APIRouter, HTTPException, UploadFile, File, Form, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from src.models.article import MedicalArticle, ArticleCreate
from src.services import article_service
from src.api.dependencies import get_db

router = APIRouter(prefix="/articles", tags=["Medical Articles"])


@router.post("", response_model=MedicalArticle, status_code=201)
async def index_article(data: ArticleCreate, db: AsyncSession = Depends(get_db)) -> MedicalArticle:
    return await article_service.create_and_index_article(db, data)


@router.post("/upload", response_model=MedicalArticle, status_code=201)
async def upload_pdf(
    db: AsyncSession = Depends(get_db),
    file: UploadFile = File(...),
    title: str = Form(...),
    authors: str = Form(default=""),
    journal: str = Form(default=""),
    year: int | None = Form(default=None),
    doi: str = Form(default=""),
    category: str = Form(default="general"),
) -> MedicalArticle:
    if not file.filename or not file.filename.endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files are accepted")

    try:
        from pypdf import PdfReader
        content_bytes = await file.read()
        reader = PdfReader(io.BytesIO(content_bytes))
        text_parts = [page.extract_text() or "" for page in reader.pages]
        content = "\n\n".join(text_parts).strip()
    except Exception as e:
        raise HTTPException(status_code=422, detail=f"Failed to extract PDF text: {e}")

    if not content:
        raise HTTPException(status_code=422, detail="Could not extract text from PDF")

    data = ArticleCreate(
        title=title,
        content=content,
        authors=[a.strip() for a in authors.split(",") if a.strip()],
        journal=journal or None,
        year=year,
        doi=doi or None,
        category=category,
    )
    return await article_service.create_and_index_article(db, data)


@router.get("", response_model=list[MedicalArticle])
async def list_articles(db: AsyncSession = Depends(get_db)) -> list[MedicalArticle]:
    return await article_service.list_articles(db)


@router.get("/{article_id}", response_model=MedicalArticle)
async def get_article(article_id: UUID, db: AsyncSession = Depends(get_db)) -> MedicalArticle:
    article = await article_service.get_article(db, article_id)
    if not article:
        raise HTTPException(status_code=404, detail="Article not found")
    return article


@router.delete("/{article_id}", status_code=204)
async def delete_article(article_id: UUID, db: AsyncSession = Depends(get_db)) -> None:
    if not await article_service.delete_article(db, article_id):
        raise HTTPException(status_code=404, detail="Article not found")
