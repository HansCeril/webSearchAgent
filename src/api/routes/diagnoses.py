from uuid import UUID
from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from src.models.diagnosis import DiagnosisReport
from src.models.analysis import BiologicalAnalysis
from src.services import diagnosis_service, patient_service
from src.api.dependencies import get_db, get_analysis_or_404

router = APIRouter(prefix="/diagnoses", tags=["Diagnoses"])


@router.post("/analysis/{analysis_id}", response_model=DiagnosisReport, status_code=201)
async def diagnose_analysis(
    analysis: BiologicalAnalysis = Depends(get_analysis_or_404),
    db: AsyncSession = Depends(get_db),
) -> DiagnosisReport:
    patient = await patient_service.get_patient(db, analysis.patient_id)
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")
    return await diagnosis_service.run_and_save_diagnosis(db, patient, analysis)


@router.get("/{diagnosis_id}", response_model=DiagnosisReport)
async def get_diagnosis(diagnosis_id: UUID, db: AsyncSession = Depends(get_db)) -> DiagnosisReport:
    report = await diagnosis_service.get_diagnosis(db, diagnosis_id)
    if not report:
        raise HTTPException(status_code=404, detail="Diagnosis not found")
    return report


@router.get("/patient/{patient_id}", response_model=list[DiagnosisReport])
async def list_by_patient(patient_id: UUID, db: AsyncSession = Depends(get_db)) -> list[DiagnosisReport]:
    return await diagnosis_service.list_diagnoses_by_patient(db, patient_id)


@router.get("/analysis/{analysis_id}/reports", response_model=list[DiagnosisReport])
async def list_by_analysis(analysis_id: UUID, db: AsyncSession = Depends(get_db)) -> list[DiagnosisReport]:
    return await diagnosis_service.list_diagnoses_by_analysis(db, analysis_id)
