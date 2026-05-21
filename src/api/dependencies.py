from uuid import UUID
from fastapi import Depends, HTTPException, Path
from sqlalchemy.ext.asyncio import AsyncSession
from src.storage.database import get_session
from src.models.patient import Patient
from src.models.analysis import BiologicalAnalysis


async def get_db() -> AsyncSession:
    async for session in get_session():
        yield session


async def get_patient_or_404(
    patient_id: UUID = Path(...),
    db: AsyncSession = Depends(get_db),
) -> Patient:
    from src.services import patient_service
    patient = await patient_service.get_patient(db, patient_id)
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")
    return patient


async def get_analysis_or_404(
    analysis_id: UUID = Path(...),
    db: AsyncSession = Depends(get_db),
) -> BiologicalAnalysis:
    from src.services import analysis_service
    analysis = await analysis_service.get_analysis(db, analysis_id)
    if not analysis:
        raise HTTPException(status_code=404, detail="Analysis not found")
    return analysis
