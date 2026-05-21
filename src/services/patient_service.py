from uuid import UUID
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, delete
from src.models.patient import Patient, PatientCreate
from src.storage.db_models import PatientTable, AnalysisTable, DiagnosisTable


def _to_model(row: PatientTable) -> Patient:
    return Patient.model_validate(row, from_attributes=True)


async def create_patient(db: AsyncSession, data: PatientCreate) -> Patient:
    row = PatientTable(**data.model_dump())
    db.add(row)
    await db.commit()
    await db.refresh(row)
    return _to_model(row)


async def get_patient(db: AsyncSession, patient_id: UUID) -> Patient | None:
    row = await db.get(PatientTable, patient_id)
    return _to_model(row) if row else None


async def list_patients(db: AsyncSession) -> list[Patient]:
    result = await db.execute(select(PatientTable).order_by(PatientTable.created_at.desc()))
    return [_to_model(r) for r in result.scalars().all()]


async def delete_patient(db: AsyncSession, patient_id: UUID) -> bool:
    row = await db.get(PatientTable, patient_id)
    if not row:
        return False
    await db.execute(delete(DiagnosisTable).where(DiagnosisTable.patient_id == patient_id))
    await db.execute(delete(AnalysisTable).where(AnalysisTable.patient_id == patient_id))
    await db.delete(row)
    await db.commit()
    return True
