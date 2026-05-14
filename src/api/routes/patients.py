from uuid import UUID
from fastapi import APIRouter, HTTPException, Depends
from src.models.patient import Patient, PatientCreate
from src.services import patient_service
from src.api.dependencies import get_patient_or_404

router = APIRouter(prefix="/patients", tags=["Patients"])


@router.post("", response_model=Patient, status_code=201)
async def create_patient(data: PatientCreate) -> Patient:
    return patient_service.create_patient(data)


@router.get("", response_model=list[Patient])
async def list_patients() -> list[Patient]:
    return patient_service.list_patients()


@router.get("/{patient_id}", response_model=Patient)
async def get_patient(patient: Patient = Depends(get_patient_or_404)) -> Patient:
    return patient


@router.delete("/{patient_id}", status_code=204)
async def delete_patient(patient_id: UUID) -> None:
    if not patient_service.delete_patient(patient_id):
        raise HTTPException(status_code=404, detail="Patient not found")
