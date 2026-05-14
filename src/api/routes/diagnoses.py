from uuid import UUID
from fastapi import APIRouter, HTTPException, Depends
from src.models.diagnosis import DiagnosisReport
from src.services import diagnosis_service, analysis_service, patient_service
from src.api.dependencies import get_analysis_or_404
from src.models.analysis import BiologicalAnalysis

router = APIRouter(prefix="/diagnoses", tags=["Diagnoses"])


@router.post("", response_model=DiagnosisReport, status_code=201)
async def create_diagnosis(analysis: BiologicalAnalysis = Depends(get_analysis_or_404)) -> DiagnosisReport:
    patient = patient_service.get_patient(analysis.patient_id)
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found for this analysis")
    return diagnosis_service.run_and_save_diagnosis(patient, analysis)


@router.post("/analysis/{analysis_id}", response_model=DiagnosisReport, status_code=201)
async def diagnose_analysis(analysis: BiologicalAnalysis = Depends(get_analysis_or_404)) -> DiagnosisReport:
    patient = patient_service.get_patient(analysis.patient_id)
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")
    return diagnosis_service.run_and_save_diagnosis(patient, analysis)


@router.get("/{diagnosis_id}", response_model=DiagnosisReport)
async def get_diagnosis(diagnosis_id: UUID) -> DiagnosisReport:
    report = diagnosis_service.get_diagnosis(diagnosis_id)
    if not report:
        raise HTTPException(status_code=404, detail="Diagnosis report not found")
    return report


@router.get("/patient/{patient_id}", response_model=list[DiagnosisReport])
async def list_by_patient(patient_id: UUID) -> list[DiagnosisReport]:
    return diagnosis_service.list_diagnoses_by_patient(patient_id)


@router.get("/analysis/{analysis_id}/reports", response_model=list[DiagnosisReport])
async def list_by_analysis(analysis_id: UUID) -> list[DiagnosisReport]:
    return diagnosis_service.list_diagnoses_by_analysis(analysis_id)
