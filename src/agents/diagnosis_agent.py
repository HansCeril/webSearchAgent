"""Thin adapter that runs the LangGraph diagnosis pipeline and maps its
output to the :class:`~src.models.diagnosis.DiagnosisReport` Pydantic model.
"""
import logging
from src.models.diagnosis import DiagnosisReport, DiagnosisEntry, SeverityLevel
from src.models.patient import Patient
from src.models.analysis import BiologicalAnalysis
from src.rag.graph import get_diagnosis_graph

logger = logging.getLogger(__name__)


def run_diagnosis(patient: Patient, analysis: BiologicalAnalysis) -> DiagnosisReport:
    """Execute the RAG diagnosis graph and return a structured report.

    Serialises *patient* and *analysis* to plain dicts, initialises an empty
    :class:`~src.rag.graph.DiagnosisState`, and invokes the compiled LangGraph
    pipeline synchronously.  The graph runs up to two retrieval iterations
    (``generate_queries → retrieve → grade_docs``) before calling
    ``generate_report`` with the collected evidence.

    Args:
        patient: Validated patient record from the database.
        analysis: Biological analysis whose results will be diagnosed.

    Returns:
        A :class:`~src.models.diagnosis.DiagnosisReport` populated from the
        JSON object produced by the ``generate_report`` graph node.
    """
    graph = get_diagnosis_graph()

    result = graph.invoke({
        "patient": patient.model_dump(mode="json"),
        "analysis": analysis.model_dump(mode="json"),
        "queries": [],
        "pending_docs": [],
        "relevant_docs": [],
        "seen_titles": [],
        "iterations": 0,
        "report": None,
    })

    data = result["report"]

    return DiagnosisReport(
        patient_id=patient.id,
        analysis_id=analysis.id,
        differential_diagnoses=[
            DiagnosisEntry(**d) for d in data.get("differential_diagnoses", [])
        ],
        severity=SeverityLevel(data.get("severity", "routine")),
        key_findings=data.get("key_findings", []),
        recommendations=data.get("recommendations", []),
        references=data.get("references", []),
    )
