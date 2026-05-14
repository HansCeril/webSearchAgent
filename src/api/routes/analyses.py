from uuid import UUID
from fastapi import APIRouter, HTTPException, Depends
from src.models.analysis import BiologicalAnalysis, AnalysisCreate
from src.services import analysis_service, patient_service
from src.api.dependencies import get_analysis_or_404

router = APIRouter(prefix="/analyses", tags=["Analyses"])


@router.post("", response_model=BiologicalAnalysis, status_code=201)
async def create_analysis(data: AnalysisCreate) -> BiologicalAnalysis:
    if not patient_service.get_patient(data.patient_id):
        raise HTTPException(status_code=404, detail="Patient not found")
    return analysis_service.create_analysis(data)


@router.get("", response_model=list[BiologicalAnalysis])
async def list_analyses() -> list[BiologicalAnalysis]:
    return analysis_service.list_analyses()


@router.get("/patient/{patient_id}", response_model=list[BiologicalAnalysis])
async def list_by_patient(patient_id: UUID) -> list[BiologicalAnalysis]:
    return analysis_service.list_analyses_by_patient(patient_id)


@router.get("/{analysis_id}", response_model=BiologicalAnalysis)
async def get_analysis(analysis: BiologicalAnalysis = Depends(get_analysis_or_404)) -> BiologicalAnalysis:
    return analysis
