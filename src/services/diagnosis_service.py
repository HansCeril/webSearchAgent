import asyncio
from uuid import UUID
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from src.models.diagnosis import DiagnosisReport
from src.models.patient import Patient
from src.models.analysis import BiologicalAnalysis
from src.storage.db_models import DiagnosisTable
from src.agents.diagnosis_agent import run_diagnosis


def _to_model(row: DiagnosisTable) -> DiagnosisReport:
    return DiagnosisReport.model_validate(row, from_attributes=True)


async def run_and_save_diagnosis(
    db: AsyncSession, patient: Patient, analysis: BiologicalAnalysis
) -> DiagnosisReport:
    report = await asyncio.to_thread(run_diagnosis, patient, analysis)
    payload = report.model_dump(mode="json")
    row = DiagnosisTable(**payload)
    db.add(row)
    await db.commit()
    await db.refresh(row)
    return _to_model(row)


async def get_diagnosis(db: AsyncSession, diagnosis_id: UUID) -> DiagnosisReport | None:
    row = await db.get(DiagnosisTable, diagnosis_id)
    return _to_model(row) if row else None


async def list_diagnoses_by_patient(db: AsyncSession, patient_id: UUID) -> list[DiagnosisReport]:
    result = await db.execute(
        select(DiagnosisTable)
        .where(DiagnosisTable.patient_id == patient_id)
        .order_by(DiagnosisTable.created_at.desc())
    )
    return [_to_model(r) for r in result.scalars().all()]


async def list_diagnoses_by_analysis(db: AsyncSession, analysis_id: UUID) -> list[DiagnosisReport]:
    result = await db.execute(
        select(DiagnosisTable)
        .where(DiagnosisTable.analysis_id == analysis_id)
        .order_by(DiagnosisTable.created_at.desc())
    )
    return [_to_model(r) for r in result.scalars().all()]
