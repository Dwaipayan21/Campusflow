# CampusFlow — System Architecture (Planned & Current)

> **Status:** `frontend/` is implemented (React 19 + Vite + Tailwind CSS 4 + in-memory mocks). `backend/`, `ai-engine/`, MongoDB, and Redis are **planned** and not yet implemented.

## 1. High-Level Architecture

```mermaid
flowchart TB
    subgraph Client["Client Layer (Implemented)"]
        UI["React 19 + Vite SPA (frontend/)"]
        AX["Axios apiClient (JWT Bearer)"]
        UI --> AX
    end

    subgraph Backend["Application Layer (Planned: backend/)"]
        API["FastAPI REST API"]
        AUTH["JWT Auth + RBAC"]
        SVC["Business Services (Complaints, Incidents, Admin, Notifications)"]
        BG["Background Task Trigger / Worker"]
        API --> AUTH
        API --> SVC
        SVC --> BG
    end

    subgraph AI["Agentic AI Layer (Planned: ai-engine/)"]
        LG["LangGraph Triage & Monitoring Workflow"]
        TOOLS["Approved Backend Read/Search Tools"]
        TF["TrueFoundry AI Gateway (LLM Routing & Observability)"]
        LG --> TOOLS
        LG --> TF
    end

    subgraph Data["Data & Storage Layer (Planned)"]
        MDB[("MongoDB (Primary Source of Truth)")]
        RDS[("Redis (Cache, Rate Limit, Short-Lived State)")]
        OBJ[("S3-Compatible Object Storage (Attachments & Evidence)")]
    end

    AX -->|"HTTPS / REST JSON & Multipart"| API
    SVC --> MDB
    SVC --> RDS
    SVC --> OBJ
    BG --> LG
    TOOLS --> MDB
```

## 2. Target Repository Structure

The existing `frontend/` remains in place. The planned backend and AI modules sit alongside it at the repository root (`Campusflow/`):

```text
Campusflow/
├── frontend/                  # Implemented: React 19 + Vite + Tailwind CSS 4 (JS ES modules)
├── backend/                   # Planned: Python + FastAPI (currently contains only a stub package.json to be removed)
│   ├── app/
│   │   ├── main.py
│   │   ├── core/              # Settings, security (JWT, password hashing), logging
│   │   ├── database/          # MongoDB (Motor/PyMongo) & Redis clients, index setup
│   │   ├── models/            # MongoDB document helpers / ODM models
│   │   ├── schemas/           # Pydantic request/response DTOs
│   │   ├── routes/            # FastAPI routers (/api/auth, /api/complaints, /api/incidents, /api/admin, /api/notifications)
│   │   ├── services/          # Business logic & state transitions
│   │   ├── middleware/        # CORS, rate limiting, error handlers
│   │   ├── utils/             # ID formatting, file validation, S3 helpers
│   │   └── workers/           # Async triage runner, SLA monitor
│   ├── tests/
│   ├── requirements.txt
│   └── .env.example
├── ai-engine/                 # Planned: LangGraph + TrueFoundry integration
│   ├── agents/                # Understanding, Priority, Routing, Verification nodes
│   ├── graph/                 # LangGraph StateGraph definition & state schema
│   ├── tools/                 # Scoped, read-only lookup tools for duplicate detection
│   ├── integrations/          # TrueFoundry AI Gateway client & model config
│   ├── schemas/               # Pydantic structured output contracts
│   ├── tests/
│   ├── requirements.txt
│   └── .env.example
├── docs/
│   ├── api-assumptions.md     # Existing frontend API contract
│   ├── ARCHITECTURE.md
│   ├── DATABASE_DESIGN.md
│   ├── API_DOCUMENTATION.md
│   ├── AI_WORKFLOW.md
│   └── DEVELOPMENT_PLAN.md
├── .gitignore
└── README.md
```

## 3. Core Architectural Decisions

1. **Complaint vs. Shared Incident Separation**
   - Every user submission is stored permanently as an individual `complaint` document.
   - Related complaints pointing to the same root cause (e.g., 20 students reporting Hostel Block B Wi-Fi failure) are linked to one shared `incident` document via `incidentId`.
   - Departments and administrators act on the `incident`, and status updates/notifications fan out to all linked complainants.
2. **2-Role MVP Alignment (`student`, `admin`)**
   - The existing `frontend/` and `docs/api-assumptions.md` implement `student` and `admin` roles (with `operator` removed from the frontend).
   - For the hackathon MVP, `backend/` will serve `student` and `admin` endpoints matching `frontend/src/services/*`.
   - The MongoDB schema retains `assignments` and `departments` so department-level operator workflows can be enabled cleanly in Phase 2 without breaking changes.
3. **Human-in-the-Loop AI Governance**
   - AI outputs from `ai-engine/` are stored as **recommendations** in `ai_decisions` and on the complaint/incident.
   - An `admin` must review and approve/override category, priority, and department (`POST /api/admin/incidents/{id}/approve`).
   - AI cannot close physical maintenance incidents without required verification.
4. **MongoDB as Source of Truth, Redis as Ephemeral Layer**
   - MongoDB persists all users, complaints, incidents, updates, AI decisions, escalations, notifications, attachments, and audit logs.
   - Redis is strictly for caching (`admin/dashboard` summary), API rate limiting, and short-lived background job/workflow state.
5. **Independent Deployment**
   - `frontend/` builds to static assets (`dist/`) and communicates via `VITE_API_BASE_URL`.
   - `backend/` runs as an independent ASGI service (`uvicorn app.main:app`) importing `ai-engine/` as an internal Python package or local module.
