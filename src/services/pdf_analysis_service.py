"""
Extract structured biological analysis data from a PDF lab report using Claude.

Two-step flow:
  1. extract_analysis_preview(pdf_bytes) -> dict  (not saved, for frontend preview)
  2. The frontend posts the (optionally edited) data to POST /analyses (existing endpoint)
"""

import io
import json
import re
from datetime import date

import anthropic

from src.core.config import get_settings
from src.models.analysis import AnalysisCreate, AnalysisType, TestResult, TestResultStatus


_SYSTEM = """\
You are a medical data extraction expert specialising in biological laboratory reports.
You extract structured data from lab report text with high accuracy.
Always return valid JSON only — no prose, no markdown fences."""

_USER_TEMPLATE = """\
Extract all structured information from the laboratory report below.

Return ONLY a single JSON object matching this exact schema — no explanations:

{{
  "analysis_type": "<one of: blood_count | metabolic_panel | liver_function | lipid_panel | thyroid | tumor_markers | inflammatory_markers | coagulation | electrolytes | hormones | urine_analysis | custom>",
  "laboratory": "<lab name or null>",
  "collection_date": "<YYYY-MM-DD or null>",
  "clinical_notes": "<any clinical context found in the report or null>",
  "results": [
    {{
      "name": "<parameter name in the report language>",
      "value": <numeric value if possible, else the string as-is>,
      "unit": "<unit string, empty string if absent>",
      "reference_min": <lower bound as number or null>,
      "reference_max": <upper bound as number or null>,
      "status": "<normal | high | low | critical_high | critical_low | abnormal>"
    }}
  ]
}}

Rules for status:
- normal     : value within [reference_min, reference_max]
- high       : value > reference_max (moderately above)
- low        : value < reference_min (moderately below)
- critical_high : dangerously above normal (flagged H*, HH, *, CRITIC)
- critical_low  : dangerously below normal (flagged L*, LL, *, CRITIC)
- abnormal   : qualitative abnormality with no clear direction

analysis_type mapping heuristics:
- blood_count          : hemoglobin, WBC, RBC, platelets, MCV, MCH
- metabolic_panel      : glucose, BUN, creatinine, electrolytes panel
- liver_function       : ALT, AST, GGT, bilirubin, alkaline phosphatase, albumin
- lipid_panel          : cholesterol, LDL, HDL, triglycerides
- thyroid              : TSH, FT3, FT4, T3, T4
- tumor_markers        : PSA, CA-125, CEA, AFP, CA19-9
- inflammatory_markers : CRP, ESR, ferritin, fibrinogen
- coagulation          : PT, INR, aPTT, fibrinogen, D-dimer
- electrolytes         : sodium, potassium, chloride, calcium, magnesium, phosphate
- hormones             : cortisol, testosterone, estradiol, FSH, LH, prolactin
- urine_analysis       : urinalysis parameters
- custom               : anything else

Laboratory report text:
---
{text}
---"""


def _extract_pdf_text(pdf_bytes: bytes) -> str:
    from pypdf import PdfReader
    reader = PdfReader(io.BytesIO(pdf_bytes))
    parts = [page.extract_text() or "" for page in reader.pages]
    text = "\n\n".join(parts).strip()
    if not text:
        raise ValueError("No text could be extracted from this PDF.")
    return text


def _parse_claude_response(raw: str) -> dict:
    """Strip any accidental markdown fences and parse JSON."""
    cleaned = re.sub(r"^```(?:json)?\s*", "", raw.strip(), flags=re.IGNORECASE)
    cleaned = re.sub(r"\s*```$", "", cleaned.strip())
    return json.loads(cleaned)


def _coerce_result(r: dict) -> TestResult:
    raw_val = r.get("value", "")
    try:
        value: float | str = float(str(raw_val).replace(",", "."))
    except (ValueError, TypeError):
        value = str(raw_val)

    def _opt_float(v) -> float | None:
        try:
            return float(str(v).replace(",", ".")) if v is not None else None
        except (ValueError, TypeError):
            return None

    status_raw = str(r.get("status", "normal")).lower()
    try:
        status = TestResultStatus(status_raw)
    except ValueError:
        status = TestResultStatus.abnormal

    return TestResult(
        name=str(r.get("name", "Paramètre inconnu")),
        value=value,
        unit=str(r.get("unit", "")),
        reference_min=_opt_float(r.get("reference_min")),
        reference_max=_opt_float(r.get("reference_max")),
        status=status,
        notes=r.get("notes"),
    )


async def extract_analysis_preview(pdf_bytes: bytes) -> dict:
    """
    Extract analysis data from a PDF lab report.

    Returns a plain dict compatible with AnalysisCreate (patient_id excluded)
    so the frontend can display and edit it before saving.
    """
    text = _extract_pdf_text(pdf_bytes)

    settings = get_settings()
    client = anthropic.Anthropic(api_key=settings.anthropic_api_key)

    # Use haiku for speed and cost — this is structured extraction, not reasoning
    response = client.messages.create(
        model="claude-haiku-4-5-20251001",
        max_tokens=4096,
        system=_SYSTEM,
        messages=[{"role": "user", "content": _USER_TEMPLATE.format(text=text[:12_000])}],
    )

    raw = response.content[0].text
    data = _parse_claude_response(raw)

    # Validate & normalise analysis_type
    try:
        analysis_type = AnalysisType(data.get("analysis_type", "custom"))
    except ValueError:
        analysis_type = AnalysisType.custom

    results = [_coerce_result(r) for r in data.get("results", [])]

    collection_date = data.get("collection_date")
    if not collection_date:
        collection_date = date.today().isoformat()

    return {
        "analysis_type": analysis_type.value,
        "laboratory": data.get("laboratory"),
        "collection_date": collection_date,
        "clinical_notes": data.get("clinical_notes"),
        "results": [r.model_dump(mode="json") for r in results],
        # patient_id is filled by the caller / frontend
    }
