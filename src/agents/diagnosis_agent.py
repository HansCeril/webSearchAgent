import logging
from src.core.claude_client import get_claude_client
from src.core.config import get_settings
from src.rag.retriever import search_medical_literature
from src.models.diagnosis import DiagnosisReport, DiagnosisEntry, SeverityLevel
from src.models.patient import Patient
from src.models.analysis import BiologicalAnalysis
from src.agents.prompts import MEDICAL_SYSTEM_PROMPT, format_analysis_for_agent

logger = logging.getLogger(__name__)

SEARCH_TOOL = {
    "name": "search_medical_literature",
    "description": (
        "Search scientific medical literature and clinical guidelines for information "
        "about symptoms, laboratory values, diseases, and diagnostic criteria. "
        "Use specific queries about biomarker patterns and differential diagnoses."
    ),
    "input_schema": {
        "type": "object",
        "properties": {
            "query": {
                "type": "string",
                "description": "Specific medical search query (e.g., 'elevated ferritin hemochromatosis diagnosis')",
            },
            "n_results": {
                "type": "integer",
                "description": "Number of results to retrieve (default: 5, max: 10)",
                "default": 5,
            },
        },
        "required": ["query"],
    },
}

GENERATE_REPORT_TOOL = {
    "name": "generate_diagnosis_report",
    "description": "Generate the final structured medical diagnosis report with differential diagnoses, severity assessment, and recommendations.",
    "input_schema": {
        "type": "object",
        "properties": {
            "differential_diagnoses": {
                "type": "array",
                "description": "Ranked list of possible diagnoses (most likely first)",
                "items": {
                    "type": "object",
                    "properties": {
                        "condition": {"type": "string", "description": "Name of the condition or disease"},
                        "icd_code": {"type": "string", "description": "ICD-10 code if known"},
                        "probability": {
                            "type": "string",
                            "enum": ["high", "moderate", "low"],
                            "description": "Probability of this diagnosis",
                        },
                        "supporting_findings": {
                            "type": "array",
                            "items": {"type": "string"},
                            "description": "Laboratory findings supporting this diagnosis",
                        },
                        "evidence_summary": {
                            "type": "string",
                            "description": "Brief summary of medical evidence supporting this diagnosis",
                        },
                    },
                    "required": ["condition", "probability", "supporting_findings", "evidence_summary"],
                },
            },
            "severity": {
                "type": "string",
                "enum": ["routine", "urgent", "emergency"],
                "description": "Clinical urgency: emergency (life-threatening, immediate action needed), urgent (within 24-48h), routine (outpatient follow-up)",
            },
            "key_findings": {
                "type": "array",
                "items": {"type": "string"},
                "description": "Most significant abnormal findings driving the differential",
            },
            "recommendations": {
                "type": "array",
                "items": {"type": "string"},
                "description": "Specific clinical recommendations (further tests, specialist referral, treatment initiation)",
            },
            "references": {
                "type": "array",
                "items": {"type": "string"},
                "description": "Medical literature sources referenced (title + year)",
            },
        },
        "required": ["differential_diagnoses", "severity", "key_findings", "recommendations"],
    },
}

MAX_SEARCH_CALLS = 8


def run_diagnosis(patient: Patient, analysis: BiologicalAnalysis) -> DiagnosisReport:
    client = get_claude_client()
    settings = get_settings()

    system = [{"type": "text", "text": MEDICAL_SYSTEM_PROMPT, "cache_control": {"type": "ephemeral"}}]

    user_message = format_analysis_for_agent(
        patient.model_dump(mode="json"),
        analysis.model_dump(mode="json"),
    )
    messages = [{"role": "user", "content": user_message}]

    search_calls = 0
    report_data: dict | None = None

    while report_data is None:
        tools = [SEARCH_TOOL, GENERATE_REPORT_TOOL]
        tool_choice = {"type": "auto"}

        if search_calls >= MAX_SEARCH_CALLS:
            tools = [GENERATE_REPORT_TOOL]
            tool_choice = {"type": "tool", "name": "generate_diagnosis_report"}

        response = client.messages.create(
            model=settings.claude_model,
            max_tokens=4096,
            system=system,
            tools=tools,
            tool_choice=tool_choice,
            messages=messages,
        )

        tool_results = []
        for block in response.content:
            if block.type == "tool_use":
                if block.name == "search_medical_literature":
                    search_calls += 1
                    n = min(block.input.get("n_results", 5), 10)
                    results = search_medical_literature(block.input["query"], n_results=n)
                    formatted = _format_search_results(results)
                    logger.info("Search: %s → %d results", block.input["query"], len(results))
                    tool_results.append({
                        "type": "tool_result",
                        "tool_use_id": block.id,
                        "content": formatted,
                    })
                elif block.name == "generate_diagnosis_report":
                    report_data = block.input

        if tool_results:
            messages.append({"role": "assistant", "content": response.content})
            messages.append({"role": "user", "content": tool_results})
        elif response.stop_reason == "end_turn" and report_data is None:
            # No tool calls and ended — force report generation
            messages.append({"role": "assistant", "content": response.content})
            messages.append({"role": "user", "content": "Now call generate_diagnosis_report with your findings."})

    return DiagnosisReport(
        patient_id=patient.id,
        analysis_id=analysis.id,
        differential_diagnoses=[
            DiagnosisEntry(**d) for d in report_data.get("differential_diagnoses", [])
        ],
        severity=SeverityLevel(report_data.get("severity", "routine")),
        key_findings=report_data.get("key_findings", []),
        recommendations=report_data.get("recommendations", []),
        references=report_data.get("references", []),
    )


def _format_search_results(results: list[dict]) -> str:
    if not results:
        return "No relevant articles found for this query."

    parts = []
    for i, r in enumerate(results, 1):
        ref = f"{r['title']}"
        if r.get("authors"):
            authors = r["authors"] if isinstance(r["authors"], list) else [r["authors"]]
            ref += f" — {', '.join(authors[:3])}"
        if r.get("year"):
            ref += f" ({r['year']})"
        if r.get("journal"):
            ref += f". {r['journal']}"

        parts.append(f"### Result {i} (Score: {r['score']})\n**{ref}**\n\n{r['content']}")

    return "\n\n---\n\n".join(parts)
