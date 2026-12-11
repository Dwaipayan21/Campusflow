# CampusFlow — Agentic AI Workflow Design (Planned)

> **Status:** Planned. No LangGraph or TrueFoundry code exists in the repository yet.
> **Owner:** Saket Govindam Shaw (AI Integration Developer), coordinated with Swagata Debnath & Dwaipayan Barui.

## 1. Design Philosophy

- **Pragmatic hybrid architecture:** Use deterministic Python for rules, thresholds, SLA math, and database writes; use LLMs (via TrueFoundry AI Gateway) only where semantic understanding is needed.
- **Structured outputs only:** Every LLM call must return a Pydantic-validated JSON schema.
- **No unrestricted DB access:** Agents call scoped, read-only backend tools; the FastAPI service layer owns all MongoDB writes and state transitions.
- **Human-in-the-loop:** AI produces *recommendations*. Admins approve or override routing/priority, and incidents cannot be closed without verification.

## 2. LangGraph Triage Workflow

```mermaid
flowchart LR
    START([New Complaint Persisted]) --> U["1. Complaint Understanding Node (LLM via TrueFoundry)"]
    U --> D["2. Duplicate Detection Node (Deterministic + Similarity Tool)"]
    D --> P["3. Priority Assessment Node (LLM + Rule Guardrails)"]
    P --> R["4. Department Routing Node (Deterministic Mapping + LLM Fallback)"]
    R --> OUT([Return Validated TriageRecommendation to FastAPI])
```

### Shared Graph State (`TriageState`)

```python
class TriageState(TypedDict):
    complaint_id: str
    title: str
    description: str
    user_category: str
    user_location: str
    # Populated by nodes:
    summary: str
    extracted_category: str
    extracted_location: str
    impact_scope: str              # single_user | room_or_floor | building_wide | safety_hazard
    duplicate_candidate_incident_id: Optional[str]
    duplicate_confidence: float
    recommended_priority: str      # low | medium | high | critical
    priority_reason: str
    recommended_department: str    # from DEPARTMENTS enum
    department_reason: str
    model_name: str
    truefoundry_trace_id: Optional[str]
    error: Optional[str]
```

## 3. Component Breakdown

1. **Complaint Understanding Agent (LLM via TrueFoundry)**
   - Summarizes noisy complaint text into 1-2 clear sentences.
   - Normalizes category (mapped to `CAMPUS_CATEGORIES`) and extracts structured location + `impact_scope`.
2. **Duplicate Detection Component (Deterministic Tool + Similarity)**
   - Calls approved read-only tool `search_open_incidents(category, location_hint)` to fetch active incidents (`pending_review`, `in_progress`, `reopened`) from MongoDB.
   - Computes location/category/text similarity (and optional embedding/LLM tie-break if multiple candidates exist).
   - If `duplicate_confidence >= 0.75`, recommends linking to `duplicateCandidateIncidentId`; otherwise recommends creating a new incident.
3. **Priority Assessment Agent (LLM + Deterministic Guardrails)**
   - Evaluates urgency based on `impact_scope`, safety risk, and affected-user count.
   - Deterministic guardrails: safety/electrical-hazard/campus-security keywords enforce minimum `"high"` or `"critical"`.
4. **Department Routing Component (Deterministic Table + LLM Fallback)**
   - Maps normalized category to canonical `DEPARTMENTS` (`Wi-Fi & Network` -> `IT Department`, `Water Supply` -> `Plumbing Department`, etc.), using LLM reasoning only when `category == "Other"` or ambiguous.
5. **Monitoring & Escalation Component (Deterministic Worker)**
   - Periodic background job (no LLM needed) checks `incidents` where `slaDeadlineAt < now` and `status` is not `resolved`/`verified`.
   - Inserts an `escalations` record and notifies admins.
6. **Resolution Verification Assistant (Optional / Phase 2)**
   - Checks that `resolutionNote` is non-empty and summarizes completion evidence for the verifier; never auto-closes an incident on its own.

## 4. TrueFoundry AI Gateway Integration

- `ai-engine/integrations/truefoundry_client.py` wraps the OpenAI-compatible TrueFoundry AI Gateway endpoint using `TRUEFOUNDRY_API_KEY`, `TRUEFOUNDRY_BASE_URL`, and `TRUEFOUNDRY_MODEL`.
- Configured with request timeouts, fallback model support, and trace/usage metadata logging (`truefoundryTraceId`, `modelName`) stored in `ai_decisions`.
- Credentials remain strictly in `backend/.env` / `ai-engine/.env` — never in `frontend/`.
