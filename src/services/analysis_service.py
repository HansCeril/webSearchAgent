from uuid import UUID
from src.models.analysis import BiologicalAnalysis, AnalysisCreate
from src.storage.repository import JsonRepository

_repo: JsonRepository[BiologicalAnalysis] | None = None


def get_repo() -> JsonRepository[BiologicalAnalysis]:
    global _repo
    if _repo is None:
        _repo = JsonRepository(BiologicalAnalysis, "analyses")
    return _repo


def create_analysis(data: AnalysisCreate) -> BiologicalAnalysis:
    analysis = BiologicalAnalysis(**data.model_dump())
    return get_repo().save(analysis)


def get_analysis(analysis_id: UUID) -> BiologicalAnalysis | None:
    return get_repo().get(analysis_id)


def list_analyses_by_patient(patient_id: UUID) -> list[BiologicalAnalysis]:
    return get_repo().filter_by("patient_id", patient_id)


def list_analyses() -> list[BiologicalAnalysis]:
    return get_repo().list()
