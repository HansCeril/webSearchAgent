from uuid import UUID
from src.models.diagnosis import DiagnosisReport
from src.models.patient import Patient
from src.models.analysis import BiologicalAnalysis
from src.storage.repository import JsonRepository
from src.agents.diagnosis_agent import run_diagnosis

_repo: JsonRepository[DiagnosisReport] | None = None


def get_repo() -> JsonRepository[DiagnosisReport]:
    global _repo
    if _repo is None:
        _repo = JsonRepository(DiagnosisReport, "diagnoses")
    return _repo


def run_and_save_diagnosis(patient: Patient, analysis: BiologicalAnalysis) -> DiagnosisReport:
    report = run_diagnosis(patient, analysis)
    return get_repo().save(report)


def get_diagnosis(diagnosis_id: UUID) -> DiagnosisReport | None:
    return get_repo().get(diagnosis_id)


def list_diagnoses_by_patient(patient_id: UUID) -> list[DiagnosisReport]:
    return get_repo().filter_by("patient_id", patient_id)


def list_diagnoses_by_analysis(analysis_id: UUID) -> list[DiagnosisReport]:
    return get_repo().filter_by("analysis_id", analysis_id)
