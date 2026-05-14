from fastapi import HTTPException, Path
from uuid import UUID
from src.services import patient_service, analysis_service
from src.models.patient import Patient
from src.models.analysis import BiologicalAnalysis


async def get_patient_or_404(patient_id: UUID = Path(...)) -> Patient:
    patient = patient_service.get_patient(patient_id)
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")
    return patient


async def get_analysis_or_404(analysis_id: UUID = Path(...)) -> BiologicalAnalysis:
    analysis = analysis_service.get_analysis(analysis_id)
    if not analysis:
        raise HTTPException(status_code=404, detail="Analysis not found")
    return analysis
