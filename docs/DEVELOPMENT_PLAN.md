# CampusFlow — Team Development Plan & Roadmap (Planned)

> **Status:** Planning baseline for the 4-member hackathon team.

## 1. Team Ownership Matrix

| Member | Role | Owned Directories / Modules | Primary Deliverables |
| --- | --- | --- | --- |
| **Swagata Debnath** | Team Leader & Database Lead | `docs/`, `backend/app/database/`, `backend/app/models/`, root config | MongoDB schema & indexes, Redis client setup, seed scripts, integration testing, overall coordination |
| **Dwaipayan Barui** | Backend Developer | `backend/app/core/`, `backend/app/routes/`, `backend/app/schemas/`, `backend/app/services/`, `backend/app/middleware/`, `backend/app/workers/` | FastAPI app, JWT auth + RBAC, complaints/incidents/admin/notifications REST APIs, S3 upload handling, SLA worker |
| **Rounak Dasgupta** | Frontend Developer | `frontend/` | Maintain React/Vite UI, resolve `VITE_USE_MOCKS=false` integration gaps, role-specific UX refinements, end-to-end UI testing |
| **Saket Govindam Shaw** | AI Integration Developer | `ai-engine/` | TrueFoundry AI Gateway client, LangGraph triage workflow, Pydantic structured outputs, duplicate detection tools, AI unit tests |

## 2. Module Boundaries & Contracts

- **Frontend <-> Backend:** Strictly via `docs/API_DOCUMENTATION.md` and `docs/api-assumptions.md`.
- **Backend <-> Database:** Dwaipayan uses Swagata's database/repository helpers and Pydantic/MongoDB models; no raw ad-hoc collection schemas in route handlers.
- **Backend <-> AI Engine:** Backend invokes a single clean entrypoint `run_triage_workflow(complaint_payload, db_tools) -> TriageRecommendation` and persists the validated result into `ai_decisions`, `complaints`, and `incidents`.

## 3. Parallel Workstreams & Dependencies

- **Wave 1 (Parallel):**
  - Swagata: MongoDB Atlas/local setup, collection indexes, seed data (`departments`, `locations`, demo `admin`).
  - Dwaipayan: FastAPI skeleton, `/api/auth/*`, `/api/complaints/*`, `/api/incidents/*` CRUD (initially without AI, returning `ai_processing` or rule-based stub).
  - Saket: TrueFoundry gateway connection + standalone `ai-engine/` LangGraph pipeline tested with sample complaint JSONs.
  - Rounak: Audit `frontend/` against real API shapes, fix public admin registration UI guard, add error/loading edge-case polish.
- **Wave 2 (Integration):**
  - Connect FastAPI complaint submission background task to `ai-engine/` LangGraph workflow.
  - Connect `frontend/` (`VITE_USE_MOCKS=false`) to live FastAPI on `http://localhost:8000`.
  - Wire S3/local file storage for attachments and resolution evidence.
- **Wave 3 (Hardening & Demo):**
  - End-to-end tests for Student submission -> AI duplicate grouping -> Admin approval -> Resolution -> Verification/Reopen.
  - Prepare reproducible hackathon demo script and seeded dataset.

## 4. Phased Roadmap

- **Phase 1 — Foundation & Auth:** `.gitignore`, FastAPI skeleton, MongoDB + Redis connection, JWT auth, disable public admin registration.
- **Phase 2 — Core Complaint & Incident APIs:** Complaints CRUD, incident grouping, timeline (`incident_updates`), admin dashboard & escalations, notifications.
- **Phase 3 — LangGraph & TrueFoundry:** Complaint understanding, duplicate detection, priority & department recommendation, `ai_decisions` persistence.
- **Phase 4 — File Storage, SLA & Polish:** S3 attachment/evidence upload, SLA escalation worker, frontend `VITE_USE_MOCKS=false` integration.
- **Phase 5 — Testing & Deployment:** Automated API/AI tests, frontend lint/build, independent deployment of `frontend/` and `backend/`.
