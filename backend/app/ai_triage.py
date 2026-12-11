import json
import re
from typing import Optional, TypedDict
from adaption import Adaption
from pydantic import BaseModel, Field
from langgraph.graph import StateGraph, END
from app.config import settings
from app.schemas import CAMPUS_CATEGORIES, DEPARTMENTS, PRIORITIES
from app.security import utc_now_iso

CATEGORY_TO_DEPARTMENT = {
    "Wi-Fi & Network": "IT Department",
    "Water Supply": "Plumbing Department",
    "Electricity & Power": "Electrical Department",
    "Sanitation": "Housekeeping Department",
    "Classroom Equipment": "Maintenance Department",
    "Hostel Maintenance": "Maintenance Department",
    "Safety & Access": "Campus Security",
    "Other": "Maintenance Department",
}


class LLMComplaintAnalysis(BaseModel):
    summary: str = Field(..., min_length=5, max_length=500)
    extractedCategory: str
    extractedLocation: str
    urgency: str
    impact: str
    recommendedPriority: str
    priorityReason: str
    recommendedDepartment: str
    departmentReason: str


class TriageState(TypedDict):
    title: str
    description: str
    user_category: str
    user_location: str
    open_incidents: list[dict]
    # Outputs
    summary: str
    extracted_category: str
    extracted_location: str
    urgency: str
    impact: str
    recommended_priority: str
    priority_reason: str
    recommended_department: str
    department_reason: str
    duplicate_candidate_id: Optional[str]
    duplicate_confidence: float
    ai_status: str          # "success" | "failed"
    ai_error: Optional[str]
    model_name: str


def _tokenize(text: str) -> set[str]:
    words = re.findall(r"[a-z0-9]+", text.lower())
    stopwords = {"the", "in", "at", "on", "of", "and", "to", "a", "is", "are", "for", "with", "no", "not"}
    return {w for w in words if w not in stopwords and len(w) > 1}


def _jaccard(a: set[str], b: set[str]) -> float:
    if not a or not b:
        return 0.0
    return len(a & b) / len(a | b)


def _normalize_category(value: str, fallback: str) -> str:
    for cat in CAMPUS_CATEGORIES:
        if cat.lower() == value.strip().lower():
            return cat
    return fallback if fallback in CAMPUS_CATEGORIES else "Other"


def _normalize_department(value: str, category: str) -> str:
    for dept in DEPARTMENTS:
        if dept.lower() == value.strip().lower():
            return dept
    return CATEGORY_TO_DEPARTMENT.get(category, "Maintenance Department")


def _normalize_priority(value: str) -> str:
    v = value.strip().lower()
    return v if v in PRIORITIES else "medium"


def _understand_and_recommend_node(state: TriageState) -> dict:
    """Node 1: Call Adaption AI Responses API for structured complaint understanding & routing."""
    if not settings.ADAPTION_API_KEY.strip():
        cat = _normalize_category(state["user_category"], "Other")
        dept = CATEGORY_TO_DEPARTMENT.get(cat, "Maintenance Department")
        return {
            "summary": f"[AI Unavailable - Manual Review Required] {state['title']}",
            "extracted_category": cat,
            "extracted_location": state["user_location"],
            "urgency": "unknown",
            "impact": "unknown",
            "recommended_priority": "medium",
            "priority_reason": "Fallback: Adaption AI credentials are not configured.",
            "recommended_department": dept,
            "department_reason": f"Fallback: mapped deterministically from category '{cat}'.",
            "ai_status": "failed",
            "ai_error": "Adaption API key is not configured in backend/.env.",
            "model_name": "none",
        }

    system_prompt = (
        "You are CampusFlow's campus operations triage assistant. "
        "Analyze the student complaint and return ONLY raw valid JSON with no Markdown code fences "
        "and no additional explanation. Use these exact keys:\n"
        "summary (1-2 concise sentences), "
        f"extractedCategory (must be one of: {', '.join(CAMPUS_CATEGORIES)}), "
        "extractedLocation, urgency, impact, "
        f"recommendedPriority (must be one of: {', '.join(PRIORITIES)}), "
        "priorityReason, "
        f"recommendedDepartment (must be one of: {', '.join(DEPARTMENTS)}), "
        "departmentReason."
    )
    user_prompt = (
        f"Title: {state['title']}\n"
        f"User Category: {state['user_category']}\n"
        f"User Location: {state['user_location']}\n"
        f"Description: {state['description']}"
    )

    try:
        client = Adaption(api_key=settings.ADAPTION_API_KEY.strip())
        response = client.responses.create(
            model=settings.ADAPTION_MODEL,
            instructions=system_prompt,
            input=user_prompt,
            temperature=0.1,
            max_output_tokens=1000,
        )
        raw_text = (response.output_text or "").strip()
        parsed = LLMComplaintAnalysis.model_validate(json.loads(raw_text))

        cat = _normalize_category(parsed.extractedCategory, state["user_category"])
        dept = _normalize_department(parsed.recommendedDepartment, cat)
        prio = _normalize_priority(parsed.recommendedPriority)

        return {
            "summary": parsed.summary.strip(),
            "extracted_category": cat,
            "extracted_location": parsed.extractedLocation.strip() or state["user_location"],
            "urgency": parsed.urgency.strip(),
            "impact": parsed.impact.strip(),
            "recommended_priority": prio,
            "priority_reason": parsed.priorityReason.strip(),
            "recommended_department": dept,
            "department_reason": parsed.departmentReason.strip(),
            "ai_status": "success",
            "ai_error": None,
            "model_name": settings.ADAPTION_MODEL,
        }
    except Exception as exc:
        cat = _normalize_category(state["user_category"], "Other")
        dept = CATEGORY_TO_DEPARTMENT.get(cat, "Maintenance Department")
        return {
            "summary": f"[AI Processing Failed - Manual Review Required] {state['title']}",
            "extracted_category": cat,
            "extracted_location": state["user_location"],
            "urgency": "unknown",
            "impact": "unknown",
            "recommended_priority": "medium",
            "priority_reason": "Fallback: Adaption AI call failed; admin review required.",
            "recommended_department": dept,
            "department_reason": f"Fallback: mapped deterministically from category '{cat}'.",
            "ai_status": "failed",
            "ai_error": f"{type(exc).__name__}: {exc}",
            "model_name": settings.ADAPTION_MODEL or "unknown",
        }


def _detect_duplicate_node(state: TriageState) -> dict:
    """Node 2: Deterministic similarity check against active open incidents in MongoDB."""
    best_id: Optional[str] = None
    best_score = 0.0

    comp_cat = state["extracted_category"].lower()
    comp_loc_tokens = _tokenize(state["extracted_location"] + " " + state["user_location"])
    comp_text_tokens = _tokenize(state["title"] + " " + state["description"])

    for inc in state["open_incidents"]:
        inc_cat = (inc.get("category") or "").lower()
        if inc_cat != comp_cat:
            continue

        inc_loc_tokens = _tokenize(inc.get("location", ""))
        inc_text_tokens = _tokenize(inc.get("title", "") + " " + (inc.get("aiRecommendation", {}) or {}).get("summary", ""))

        loc_sim = _jaccard(comp_loc_tokens, inc_loc_tokens)
        text_sim = _jaccard(comp_text_tokens, inc_text_tokens)
        # Weighted score: category already matches; location + text similarity
        score = round(0.55 * loc_sim + 0.45 * text_sim, 2)

        # Boost when both share strong location overlap (e.g. "hostel", "block", "b")
        if loc_sim >= 0.4 and text_sim >= 0.15:
            score = max(score, round(0.65 * loc_sim + 0.35 * max(text_sim, 0.35), 2))

        if score > best_score:
            best_score = score
            best_id = inc.get("id")

    if best_score >= 0.45 and best_id:
        return {
            "duplicate_candidate_id": best_id,
            "duplicate_confidence": min(best_score, 0.99),
        }
    return {"duplicate_candidate_id": None, "duplicate_confidence": 0.0}


def _build_triage_graph():
    graph = StateGraph(TriageState)
    graph.add_node("understand_and_recommend", _understand_and_recommend_node)
    graph.add_node("detect_duplicate", _detect_duplicate_node)
    graph.set_entry_point("understand_and_recommend")
    graph.add_edge("understand_and_recommend", "detect_duplicate")
    graph.add_edge("detect_duplicate", END)
    return graph.compile()


_triage_graph = _build_triage_graph()


def run_complaint_triage(
    title: str,
    description: str,
    category: str,
    location: str,
    open_incidents: list[dict],
) -> dict:
    """Execute the LangGraph triage workflow and return normalized recommendation data."""
    initial_state: TriageState = {
        "title": title,
        "description": description,
        "user_category": category,
        "user_location": location,
        "open_incidents": open_incidents,
        "summary": "",
        "extracted_category": category,
        "extracted_location": location,
        "urgency": "",
        "impact": "",
        "recommended_priority": "medium",
        "priority_reason": "",
        "recommended_department": CATEGORY_TO_DEPARTMENT.get(category, "Maintenance Department"),
        "department_reason": "",
        "duplicate_candidate_id": None,
        "duplicate_confidence": 0.0,
        "ai_status": "failed",
        "ai_error": None,
        "model_name": "none",
    }
    result = _triage_graph.invoke(initial_state)
    result["processedAt"] = utc_now_iso()
    return result
