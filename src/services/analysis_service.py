from uuid import UUID
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from src.models.analysis import BiologicalAnalysis, AnalysisCreate
from src.storage.db_models import AnalysisTable


def _to_model(row: AnalysisTable) -> BiologicalAnalysis:
    return BiologicalAnalysis.model_validate(row, from_attributes=True)


async def create_analysis(db: AsyncSession, data: AnalysisCreate) -> BiologicalAnalysis:
    row = AnalysisTable(
        patient_id=data.patient_id,
        analysis_type=data.analysis_type.value,
        results=[r.model_dump(mode="json") for r in data.results],
        laboratory=data.laboratory,
        collection_date=data.collection_date,
        clinical_notes=data.clinical_notes,
    )
    db.add(row)
    await db.commit()
    await db.refresh(row)
    return _to_model(row)


async def get_analysis(db: AsyncSession, analysis_id: UUID) -> BiologicalAnalysis | None:
    row = await db.get(AnalysisTable, analysis_id)
    return _to_model(row) if row else None


async def list_analyses(db: AsyncSession) -> list[BiologicalAnalysis]:
    result = await db.execute(select(AnalysisTable).order_by(AnalysisTable.created_at.desc()))
    return [_to_model(r) for r in result.scalars().all()]


async def list_analyses_by_patient(db: AsyncSession, patient_id: UUID) -> list[BiologicalAnalysis]:
    result = await db.execute(
        select(AnalysisTable)
        .where(AnalysisTable.patient_id == patient_id)
        .order_by(AnalysisTable.created_at.desc())
    )
    return [_to_model(r) for r in result.scalars().all()]
