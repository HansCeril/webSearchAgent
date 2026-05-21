from uuid import UUID
from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from src.models.patient import Patient, PatientCreate
from src.services import patient_service
from src.api.dependencies import get_db, get_patient_or_404

router = APIRouter(prefix="/patients", tags=["Patients"])


@router.post("", response_model=Patient, status_code=201)
async def create_patient(data: PatientCreate, db: AsyncSession = Depends(get_db)) -> Patient:
    return await patient_service.create_patient(db, data)


@router.get("", response_model=list[Patient])
async def list_patients(db: AsyncSession = Depends(get_db)) -> list[Patient]:
    return await patient_service.list_patients(db)


@router.get("/{patient_id}", response_model=Patient)
async def get_patient(patient: Patient = Depends(get_patient_or_404)) -> Patient:
    return patient


@router.delete("/{patient_id}", status_code=204)
async def delete_patient(patient_id: UUID, db: AsyncSession = Depends(get_db)) -> None:
    if not await patient_service.delete_patient(db, patient_id):
        raise HTTPException(status_code=404, detail="Patient not found")
