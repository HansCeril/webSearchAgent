from uuid import UUID
from fastapi import APIRouter, HTTPException, Depends, UploadFile, File
from sqlalchemy.ext.asyncio import AsyncSession
from src.models.analysis import BiologicalAnalysis, AnalysisCreate
from src.services import analysis_service, patient_service
from src.services.pdf_analysis_service import extract_analysis_preview
from src.api.dependencies import get_db, get_analysis_or_404

router = APIRouter(prefix="/analyses", tags=["Analyses"])


@router.post("", response_model=BiologicalAnalysis, status_code=201)
async def create_analysis(data: AnalysisCreate, db: AsyncSession = Depends(get_db)) -> BiologicalAnalysis:
    if not await patient_service.get_patient(db, data.patient_id):
        raise HTTPException(status_code=404, detail="Patient not found")
    return await analysis_service.create_analysis(db, data)


@router.post("/extract-pdf", status_code=200)
async def extract_pdf(file: UploadFile = File(...)) -> dict:
    """
    Extract structured analysis data from a PDF lab report (preview only — not saved).
    The frontend displays and edits the result, then calls POST /analyses to save.
    """
    if not file.filename or not file.filename.lower().endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files are accepted.")
    content = await file.read()
    if len(content) > 20 * 1024 * 1024:
        raise HTTPException(status_code=413, detail="PDF must be smaller than 20 MB.")
    try:
        return await extract_analysis_preview(content)
    except ValueError as e:
        raise HTTPException(status_code=422, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Extraction failed: {e}")


@router.get("", response_model=list[BiologicalAnalysis])
async def list_analyses(db: AsyncSession = Depends(get_db)) -> list[BiologicalAnalysis]:
    return await analysis_service.list_analyses(db)


@router.get("/patient/{patient_id}", response_model=list[BiologicalAnalysis])
async def list_by_patient(patient_id: UUID, db: AsyncSession = Depends(get_db)) -> list[BiologicalAnalysis]:
    return await analysis_service.list_analyses_by_patient(db, patient_id)


@router.get("/{analysis_id}", response_model=BiologicalAnalysis)
async def get_analysis(analysis: BiologicalAnalysis = Depends(get_analysis_or_404)) -> BiologicalAnalysis:
    return analysis
