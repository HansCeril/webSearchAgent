"""
LangGraph-based RAG diagnosis pipeline.

Graph:  START → generate_queries → retrieve → grade_docs → generate_report → END
                      ↑_________________________________↓
                        (loop if not enough relevant docs)
"""
import json
import logging
import re
from typing import TypedDict

from langgraph.graph import StateGraph, START, END

from src.core.claude_client import get_claude_client
from src.core.config import get_settings
from src.rag.retriever import search_medical_literature
from src.agents.prompts import MEDICAL_SYSTEM_PROMPT, format_analysis_for_agent

logger = logging.getLogger(__name__)

MAX_ITERATIONS = 2
MIN_RELEVANT_DOCS = 2


# ── State ──────────────────────────────────────────────────────────────────────

class DiagnosisState(TypedDict):
    patient: dict
    analysis: dict
    queries: list[str]          # all queries generated so far
    pending_docs: list[dict]    # retrieved but not yet graded
    relevant_docs: list[dict]   # graded and deemed relevant
    seen_titles: list[str]      # deduplication across iterations
    iterations: int
    report: dict | None


# ── Helpers ────────────────────────────────────────────────────────────────────

def _claude(messages: list[dict], system: str | None = None, max_tokens: int = 512) -> str:
    """Call the Claude API and return the text of the first content block."""
    client = get_claude_client()
    settings = get_settings()
    kwargs: dict = dict(model=settings.claude_model, max_tokens=max_tokens, messages=messages)
    if system:
        kwargs["system"] = system
    return client.messages.create(**kwargs).content[0].text.strip()


def _strip_json(text: str) -> str:
    """Remove surrounding markdown code fences from a JSON string."""
    text = re.sub(r"^```(?:json)?\s*", "", text.strip(), flags=re.IGNORECASE)
    return re.sub(r"\s*```$", "", text.strip())


# ── Nodes ──────────────────────────────────────────────────────────────────────

def generate_queries(state: DiagnosisState) -> dict:
    """Generate 3 PubMed-style search queries from the abnormal lab findings.

    Asks Claude to produce targeted queries based on the analysis type and
    abnormal results recorded in the current state.  On subsequent iterations
    the already-tried queries are injected into the prompt so Claude avoids
    duplicates.  Falls back to heuristic queries if Claude's response cannot
    be parsed as JSON.

    Args:
        state: Current graph state containing ``analysis`` (dict with results)
               and ``queries`` (list of previously generated queries).

    Returns:
        A state patch with ``queries`` extended by the 3 new query strings.
    """
    analysis = state["analysis"]

    abnormal = [
        f"{r['name']} = {r['value']} {r.get('unit', '')} ({r.get('status', '').upper()})"
        for r in analysis.get("results", [])
        if r.get("status") not in ("normal", None)
    ]
    findings_text = "\n".join(f"- {f}" for f in abnormal) or "No abnormal values detected."

    previous = state.get("queries", [])
    previous_note = (
        f"\n\nAlready tried — do NOT repeat: {json.dumps(previous)}" if previous else ""
    )

    prompt = (
        f"Generate 3 specific PubMed-style search queries to retrieve scientific articles "
        f"relevant to interpreting these lab results.\n\n"
        f"Analysis type: {analysis.get('analysis_type', 'unknown')}\n"
        f"Abnormal findings:\n{findings_text}"
        f"{previous_note}\n\n"
        f'Return ONLY a JSON array of 3 strings. Example: ["query 1", "query 2", "query 3"]'
    )

    raw = _claude([{"role": "user", "content": prompt}])

    try:
        match = re.search(r"\[.*?\]", raw, re.DOTALL)
        queries: list[str] = json.loads(match.group()) if match else []
    except Exception:
        queries = []

    if not queries:
        analysis_type = analysis.get("analysis_type", "laboratory")
        top = [r["name"] for r in analysis.get("results", []) if r.get("status") not in ("normal", None)][:2]
        queries = [
            f"{' '.join(top)} {analysis_type} differential diagnosis",
            f"{analysis_type} abnormal laboratory values clinical significance",
            f"{' '.join(top)} treatment guidelines" if top else f"{analysis_type} interpretation",
        ]

    logger.info("[graph] Queries: %s", queries)
    return {"queries": state.get("queries", []) + queries}


def retrieve(state: DiagnosisState) -> dict:
    """Retrieve relevant article chunks from Qdrant for the latest 3 queries.

    Calls :func:`search_medical_literature` for each of the three most recent
    queries, deduplicates results by article title across all iterations, and
    discards chunks with a cosine similarity score ≤ 0.30.

    Args:
        state: Current graph state containing ``queries`` and ``seen_titles``
               (titles already encountered in previous iterations).

    Returns:
        A state patch updating ``pending_docs`` (newly retrieved, ungraded
        chunks) and ``seen_titles`` (deduplicated title registry).
    """
    new_queries = state["queries"][-3:]
    seen = set(state.get("seen_titles", []))
    new_docs: list[dict] = []

    for query in new_queries:
        for doc in search_medical_literature.invoke({"query": query, "n_results": 4}):
            if doc["title"] not in seen and doc["score"] > 0.30:
                new_docs.append(doc)
                seen.add(doc["title"])
                logger.info("[graph] Retrieved (%.3f): %s", doc["score"], doc["title"])

    return {
        "pending_docs": state.get("pending_docs", []) + new_docs,
        "seen_titles": list(seen),
    }


def grade_docs(state: DiagnosisState) -> dict:
    """Grade all pending documents in a single Claude call.

    Sends every ungraded chunk to Claude with a summary of the lab results and
    asks it to return the 0-based indices of clinically relevant articles.
    Grading in a single batched call avoids N round-trips to the API.
    On JSON parse failure all docs are kept as a safe fallback.

    Args:
        state: Current graph state containing ``pending_docs`` (chunks to
               grade), ``analysis``, and ``iterations`` counter.

    Returns:
        A state patch clearing ``pending_docs``, appending kept chunks to
        ``relevant_docs``, and incrementing ``iterations`` by 1.
    """
    pending = state.get("pending_docs", [])
    if not pending:
        return {"pending_docs": [], "iterations": state.get("iterations", 0) + 1}

    analysis = state["analysis"]
    results_summary = "\n".join(
        f"- {r['name']}: {r['value']} {r.get('unit', '')} ({r.get('status', '?').upper()})"
        for r in analysis.get("results", [])[:12]
    )

    doc_list = "\n".join(
        f"{i}. {d['title']}\n   Excerpt: {d['content'][:300]}"
        for i, d in enumerate(pending)
    )

    prompt = (
        f"Lab analysis type: {analysis.get('analysis_type')}\n"
        f"Key results:\n{results_summary}\n\n"
        f"Which of these articles are clinically relevant to interpreting the results above?\n\n"
        f"{doc_list}\n\n"
        f"Return ONLY a JSON array of relevant 0-based indices. Example: [0, 2] or []"
    )

    raw = _claude([{"role": "user", "content": prompt}])

    try:
        match = re.search(r"\[.*?\]", raw, re.DOTALL)
        indices: list[int] = json.loads(match.group()) if match else []
    except Exception:
        indices = list(range(len(pending)))  # keep all on parse failure

    kept = [pending[i] for i in indices if 0 <= i < len(pending)]
    logger.info("[graph] Grading: %d/%d docs kept", len(kept), len(pending))

    return {
        "pending_docs": [],
        "relevant_docs": state.get("relevant_docs", []) + kept,
        "iterations": state.get("iterations", 0) + 1,
    }


def should_continue(state: DiagnosisState) -> str:
    """Decide whether to generate the report or search for more documents.

    Routes to ``"generate"`` when either condition is met:
    - At least ``MIN_RELEVANT_DOCS`` (2) relevant docs have been collected, or
    - The iteration counter has reached ``MAX_ITERATIONS`` (2).

    Otherwise routes to ``"search_more"``, looping back to ``generate_queries``.
    """
    enough = len(state.get("relevant_docs", [])) >= MIN_RELEVANT_DOCS
    max_reached = state.get("iterations", 0) >= MAX_ITERATIONS
    return "generate" if (enough or max_reached) else "search_more"


def generate_report(state: DiagnosisState) -> dict:
    """Generate the final structured diagnosis report.

    Assembles a context block from every relevant document (title, authors,
    year, journal, and up to 1000 chars of content), then calls Claude with
    the medical system prompt and the formatted patient/analysis text to
    produce a structured JSON report.

    If the first Claude response is not valid JSON, a single retry is attempted
    with an explicit instruction to return only the JSON object.

    Args:
        state: Current graph state containing ``relevant_docs``, ``patient``,
               and ``analysis``.

    Returns:
        A state patch setting ``report`` to the parsed diagnosis dict, which
        includes keys: ``differential_diagnoses``, ``severity``,
        ``key_findings``, ``recommendations``, and ``references``.
    """
    docs = state.get("relevant_docs", [])

    if docs:
        context_parts = []
        for d in docs:
            ref = d["title"]
            if d.get("authors"):
                authors = d["authors"] if isinstance(d["authors"], list) else [d["authors"]]
                ref += f" — {', '.join(authors[:3])}"
            if d.get("year"):
                ref += f" ({d['year']})"
            if d.get("journal"):
                ref += f". {d['journal']}"
            context_parts.append(f"### {ref}\n{d['content'][:1000]}")
        context = "\n\n---\n\n".join(context_parts)
    else:
        context = "No relevant medical literature found in the knowledge base."

    analysis_text = format_analysis_for_agent(state["patient"], state["analysis"])

    prompt = (
        f"{analysis_text}\n\n"
        f"## Retrieved Medical Literature\n{context}\n\n"
        f"Based on the lab results and medical literature above, generate a comprehensive "
        f"structured diagnosis report. Return ONLY a JSON object:\n"
        f'{{\n'
        f'  "differential_diagnoses": [\n'
        f'    {{\n'
        f'      "condition": "...",\n'
        f'      "icd_code": "...",\n'
        f'      "probability": "high|moderate|low",\n'
        f'      "supporting_findings": ["..."],\n'
        f'      "evidence_summary": "..."\n'
        f'    }}\n'
        f'  ],\n'
        f'  "severity": "routine|urgent|emergency",\n'
        f'  "key_findings": ["..."],\n'
        f'  "recommendations": ["..."],\n'
        f'  "references": ["Article title (year)"]\n'
        f'}}'
    )

    raw = _claude(
        [{"role": "user", "content": prompt}],
        system=MEDICAL_SYSTEM_PROMPT,
        max_tokens=4096,
    )

    try:
        report = json.loads(_strip_json(raw))
    except json.JSONDecodeError:
        # Retry with explicit instruction
        retry = _claude(
            [
                {"role": "user", "content": prompt},
                {"role": "assistant", "content": raw},
                {"role": "user", "content": "The response above is not valid JSON. Return only the JSON object, nothing else."},
            ],
            system=MEDICAL_SYSTEM_PROMPT,
            max_tokens=4096,
        )
        report = json.loads(_strip_json(retry))

    logger.info("[graph] Report generated: %d diagnoses", len(report.get("differential_diagnoses", [])))
    return {"report": report}


# ── Graph assembly ─────────────────────────────────────────────────────────────

def _build_graph():
    g = StateGraph(DiagnosisState)

    g.add_node("generate_queries", generate_queries)
    g.add_node("retrieve", retrieve)
    g.add_node("grade_docs", grade_docs)
    g.add_node("generate_report", generate_report)

    g.add_edge(START, "generate_queries")
    g.add_edge("generate_queries", "retrieve")
    g.add_edge("retrieve", "grade_docs")
    g.add_conditional_edges(
        "grade_docs",
        should_continue,
        {"generate": "generate_report", "search_more": "generate_queries"},
    )
    g.add_edge("generate_report", END)

    return g.compile()


_graph = None


def get_diagnosis_graph():
    global _graph
    if _graph is None:
        _graph = _build_graph()
    return _graph
