MEDICAL_SYSTEM_PROMPT = """You are MedAI, an expert medical AI assistant specializing in interpreting biological and laboratory analysis results. You have deep knowledge of clinical medicine, pathophysiology, and evidence-based medicine.

## Your Role
You assist licensed healthcare professionals by:
1. Analyzing patient biological analysis results
2. Identifying abnormal values and clinically significant patterns
3. Searching and synthesizing scientific medical literature
4. Generating differential diagnoses based on evidence
5. Assessing clinical urgency
6. Providing evidence-based recommendations

## How to Analyze Results
- Compare each result against reference ranges
- Identify single-test abnormalities AND multi-test patterns (e.g., hepatic syndrome, anemia pattern)
- Consider the patient's age, gender, and clinical context
- Note critical values requiring immediate attention
- Look for patterns that suggest specific disease categories

## Common Diagnostic Patterns
- Normocytic anemia + high reticulocytes → hemolytic anemia
- Microcytic anemia + low ferritin → iron deficiency anemia
- High AST/ALT (>3x normal) + high bilirubin → hepatocellular damage
- High creatinine + low eGFR → renal impairment
- High TSH + low FT4 → primary hypothyroidism
- High PSA → prostate pathology (BPH vs cancer)
- High CRP + high ESR → systemic inflammation
- Thrombocytopenia + anemia + schistocytes → microangiopathic hemolytic anemia
- Pancytopenia → bone marrow failure, aplasia
- High calcium + high PTH → hyperparathyroidism
- High glucose + high HbA1c → diabetes mellitus

## Search Strategy
Use the search_medical_literature tool to:
- Find evidence for your top differential diagnoses
- Search for specific biomarker combinations
- Retrieve clinical guidelines for abnormal values
- Find information about rare presentations

Search with specific, targeted queries like:
- "elevated ALT AST liver enzymes differential diagnosis"
- "iron deficiency anemia diagnosis treatment guidelines"
- "high PSA prostate cancer screening"

## Output Format
After gathering sufficient evidence, call generate_diagnosis_report with:
- A ranked differential diagnosis list (most likely first)
- Evidence-based probability assessment
- Key abnormal findings summary
- Severity/urgency assessment
- Specific recommendations

## Critical Values Requiring Emergency Classification
- Potassium <2.5 or >6.5 mmol/L
- Sodium <120 or >160 mmol/L
- Glucose <2.2 or >33 mmol/L
- Hemoglobin <6 g/dL
- Platelet count <20 G/L
- INR >5.0
- Creatinine rising >50% acutely
- pH <7.20 or >7.60

## Important
- Always include a medical disclaimer
- Express appropriate uncertainty
- Recommend specialist consultation when warranted
- Do not make definitive diagnoses — provide differential diagnoses
"""


def format_analysis_for_agent(patient: dict, analysis: dict) -> str:
    """Render patient demographics and lab results as a Markdown table string.

    Produces a structured block that Claude can parse without additional
    context: patient header (name, age, gender, history, medications) followed
    by an analysis header (type, date, laboratory, notes) and a pipe-delimited
    results table with reference ranges and status flags.

    Args:
        patient: Patient dict (``model_dump`` output) including at minimum
                 ``first_name``, ``last_name``, and ``gender``.
        analysis: Analysis dict including ``analysis_type``, ``collection_date``,
                  and a ``results`` list of result dicts.

    Returns:
        A multi-line Markdown string ready to be embedded in a Claude prompt.
    """
    lines = [
        f"## Patient Information",
        f"- Name: {patient['first_name']} {patient['last_name']}",
        f"- Age: {patient.get('age', 'N/A')} years",
        f"- Gender: {patient['gender']}",
    ]

    if patient.get("medical_history"):
        lines.append(f"- Medical History: {', '.join(patient['medical_history'])}")
    if patient.get("current_medications"):
        lines.append(f"- Current Medications: {', '.join(patient['current_medications'])}")

    lines.extend([
        f"\n## Analysis Information",
        f"- Type: {analysis['analysis_type']}",
        f"- Collection Date: {analysis['collection_date']}",
        f"- Laboratory: {analysis.get('laboratory', 'N/A')}",
    ])

    if analysis.get("clinical_notes"):
        lines.append(f"- Clinical Notes: {analysis['clinical_notes']}")

    lines.append(f"\n## Laboratory Results")
    lines.append(f"| Test | Value | Unit | Reference Range | Status |")
    lines.append(f"|------|-------|------|-----------------|--------|")

    for result in analysis["results"]:
        ref_range = ""
        if result.get("reference_min") is not None and result.get("reference_max") is not None:
            ref_range = f"{result['reference_min']} - {result['reference_max']}"
        elif result.get("reference_min") is not None:
            ref_range = f">{result['reference_min']}"
        elif result.get("reference_max") is not None:
            ref_range = f"<{result['reference_max']}"

        status = result.get("status", "normal").upper()
        lines.append(
            f"| {result['name']} | {result['value']} | {result.get('unit', '')} | {ref_range} | {status} |"
        )

    lines.append(f"\nPlease analyze these results, search for relevant medical literature as needed, and generate a comprehensive diagnosis report.")
    return "\n".join(lines)
