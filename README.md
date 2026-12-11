# CampusFlow — AI-Powered Campus Operations & Incident Management

CampusFlow is an AI-assisted campus operations and incident-resolution platform built for colleges, universities, and residential campuses. It centralizes student issue reporting, analyzes incoming complaints with Adaption Labs AI (`deepseek-v4-flash`) inside a LangGraph workflow, links duplicate reports into shared incidents, and gives campus administrators full human-in-the-loop control over routing, progress updates, and resolution verification.

## Table of Contents

- [A. Project Introduction](#a-project-introduction)
- [B. Key Features](#b-key-features)
- [C. Judge Quick Start — Demo Access](#c-judge-quick-start--demo-access)
- [D. Recommended Judge Evaluation Workflow](#d-recommended-judge-evaluation-workflow)
- [E. Adaption Labs AI Implementation](#e-adaption-labs-ai-implementation)
- [F. Technology Stack](#f-technology-stack)
- [G. System Architecture](#g-system-architecture)
- [H. Local Installation and Setup](#h-local-installation-and-setup)
- [I. Important Notes for Evaluators](#i-important-notes-for-evaluators)
- [J. Project Scope and Future Enhancements](#j-project-scope-and-future-enhancements)

---

## A. Project Introduction

### The Problem on University Campuses
Colleges and hostels face daily infrastructure issues—hostel Wi-Fi dropouts, classroom projector failures, electrical faults, water leaks, sanitation requests, and lab equipment breakdowns. In many institutions, these issues are still reported through scattered WhatsApp groups, phone calls, emails, or paper forms.

### Why Traditional Complaint Systems Fall Short
- **Duplicate ticket overload:** When 20 students in the same hostel floor report a Wi-Fi outage, traditional portals create 20 disconnected tickets.
- **Slow manual triage:** Staff must manually read, categorize, prioritize, and route every report.
- **No shared visibility:** Students cannot easily see whether an issue affecting their building is already being resolved.

### How CampusFlow Solves This
CampusFlow centralizes reporting, intelligent triage, and incident resolution while separating **complaints** from **incidents**:

- **Complaint:** An individual report submitted by a student or faculty member. Every original complaint record and its timeline are preserved permanently.
- **Incident:** The underlying campus problem that may be associated with multiple related complaints.

**Example:** Multiple Hostel B students reporting a Wi-Fi failure are connected to one shared incident (`INC-204`) so administrators manage one coordinated repair, while every student's individual complaint record (`CMP-1041`, `CMP-1042`, etc.) remains preserved and automatically receives progress updates.

---

## B. Key Features

The following features are implemented in the current CampusFlow prototype:

- **Student Registration & Login:** Account creation (restricted to `student` role) and JWT-based authentication.
- **Admin Authentication & Role-Based Access:** Separate `student` and `admin` portals enforced by backend JWT + RBAC checks.
- **Campus Complaint Submission:** Structured form with title, category, campus location, description, and optional file attachment (JPEG, PNG, WebP, or PDF up to 5 MB) stored locally by the backend.
- **AI-Powered Complaint Analysis:** Automated summary, category extraction, location extraction, urgency/impact assessment, priority recommendation, department routing recommendation, and reasoning via Adaption Labs (`deepseek-v4-flash`).
- **Deterministic Duplicate Detection:** Checks incoming complaints against open incidents by category, location, and text similarity.
- **Shared Incident Creation & Linking:** Automatically creates a new incident or links duplicate complaints to an existing open incident while tracking unique affected students.
- **Admin Review & Approval:** Administrators review AI recommendations and approve or override category, priority, and department with an audit trail (`ai_decisions`).
- **Incident Status & Timeline Management:** Status progression (`pending_review` -> `in_progress` -> `resolved` -> `verified` / `reopened`), admin progress notes, resolution notes, and optional resolution evidence uploads.
- **Student Complaint Tracking:** Students view their submitted complaints, AI triage output, linked shared incident status, and resolution verification/reopening controls.
- **In-App Notifications:** Per-user notifications created on complaint submission and incident status updates, polled by the frontend every 30 seconds.
- **AI Fallback & Manual-Review Handling:** If Adaption AI credentials are missing, the API fails, or output validation fails, complaints are still saved and routed with deterministic category-to-department fallback, clearly marked as requiring manual review.

---

## C. Judge Quick Start — Demo Access

> **Local Access Note:** CampusFlow is currently configured to run locally (no public deployment URL is configured in this repository). Both the FastAPI backend (`http://localhost:8000`) and the React/Vite frontend (`http://localhost:5173`) must be running locally. See [H. Local Installation and Setup](#h-local-installation-and-setup) if you need to start them.

For the fastest evaluation experience, use the **Try Demo** button located beside **Sign in** in the top navigation bar:

1. Open the CampusFlow application (`http://localhost:5173`).
2. Click **Try Demo** in the top navigation bar to open the **Explore CampusFlow Demo** dialog.
3. Choose either the **Admin Demo** or **Student Demo** card.
4. Click **Copy** next to the email and password, or click **Use This Account** to navigate to Sign In with the email and password pre-filled.
5. Review the credentials and click **Sign in** manually (the app does not auto-submit login).
6. Explore the Student or Admin workspace.

### Admin Demo
- **Email:** `admin@campusflow.edu`
- **Password:** `Admin@123`
- **Access:** Campus administration dashboard, all complaints, shared incidents, AI recommendation approval/override, and escalations.

### Student Demo
- **Email:** `student@campusflow.edu`
- **Password:** `Student@123`
- **Access:** Student complaint submission, personal complaint history, AI triage view, linked incident tracking, and notifications.

> These are shared demonstration accounts provided for hackathon evaluation. Please use the **Try Demo** option for the easiest access.

*Note: Demo login credentials are for signing into the running CampusFlow UI. Configuring the backend locally requires your own MongoDB Atlas connection string and Adaption Labs API key in `backend/.env`.*

---

## D. Recommended Judge Evaluation Workflow

Follow these steps in order to test the complete CampusFlow workflow end-to-end:

### Step 1 — Explore the Student Workspace
1. Sign in using the **Student Demo** account (`student@campusflow.edu`).
2. Review the Student Workspace (`/student`), including the summary cards (**Total Submitted**, **Active Complaints**, **Linked to Incident**) and existing complaint records.

### Step 2 — Submit a New Complaint
1. Click **New Complaint** (`/student/complaints/new`).
2. Enter the complaint details (example below) and optionally attach a JPEG, PNG, WebP, or PDF file (max 5 MB):
   - **Title:** `Laboratory Projector Not Working`
   - **Category:** `Classroom Equipment`
   - **Location:** `Computer Lab 3`
   - **Description:** `The projector in Computer Lab 3 is not turning on, preventing students from viewing lecture slides during practical sessions.`
3. Click **Submit**.

### Step 3 — Observe AI Complaint Analysis
Open the newly created complaint from the dashboard to view the **AI Recommendation** card generated by Adaption Labs AI (`deepseek-v4-flash`):
- Complaint summary
- Extracted category and location
- Urgency and impact assessment
- Recommended priority and reasoning
- Recommended department and reasoning

AI outputs are advisory recommendations for administrative review—they are not treated as final operational decisions without admin approval.

### Step 4 — Understand Duplicate Detection
CampusFlow distinguishes individual **complaints** from shared **incidents**:
1. Submit a complaint about a Hostel B Wi-Fi outage (e.g., *No Wi-Fi connectivity in Hostel Block B 3rd floor*).
2. Submit a second complaint describing the same Hostel B Wi-Fi problem.
3. CampusFlow's duplicate-detection node checks the new complaint against open incidents using deterministic category matching and location/text Jaccard similarity (not an LLM-based duplicate detector).
4. When a match is found, the new complaint is linked to the existing incident while preserving both individual complaint records.

### Step 5 — Explore Admin Workspace
1. Sign out from the student account and sign in using the **Admin Demo** account (`admin@campusflow.edu`).
2. Open the **Admin Dashboard** (`/admin`) to inspect the KPI summary, **Incidents Requiring Attention**, and **AI Decision Audit History**.
3. Open **Complaints** (`/admin/complaints`) or **Incidents** (`/admin/incidents`) to review pending items and AI recommendations.

### Step 6 — Manage the Shared Incident
Open an incident (`/admin/incidents/:id`) to:
- Inspect the linked student complaints and the unique affected students count.
- Approve or override the AI-recommended category, priority, and department (with an override reason if modified).
- Update incident status (`pending_review` -> `in_progress` -> `resolved`) and add progress notes.
- Record resolution notes and upload optional resolution evidence.
- View the chronological **Progress History** timeline and verify or reopen the incident.

### Step 7 — Return to Student Workspace
1. Sign back in as the **Student Demo** user (`student@campusflow.edu`).
2. Reopen your dashboard and click your complaint to see the updated complaint status, linked incident progress, and resolution details without needing to contact campus staff directly.

---

## E. Adaption Labs AI Implementation

### Provider, SDK & Model
- **AI Provider:** Adaption Labs API
- **SDK:** Python Adaption SDK (`adaption>=0.16.0`)
- **Model:** `deepseek-v4-flash`

### Environment Configuration
The backend reads the following variables from `backend/.env` via Pydantic `Settings` (`backend/app/config.py`):
- `ADAPTION_API_KEY`
- `ADAPTION_MODEL=deepseek-v4-flash`

### How the AI Integration Works
1. A student submits a complaint (`POST /api/complaints`).
2. FastAPI validates the request payload and optional file attachment.
3. The backend queries active open incidents (`pending_review`, `in_progress`, `reopened`) from MongoDB.
4. The LangGraph workflow (`_build_triage_graph()` in `backend/app/ai_triage.py`) starts.
5. **Node 1 (`_understand_and_recommend_node`):** Initializes `Adaption(api_key=settings.ADAPTION_API_KEY.strip())` and calls `client.responses.create(...)` with `model=settings.ADAPTION_MODEL`, `instructions=system_prompt`, `input=user_prompt`, `temperature=0.1`, and `max_output_tokens=1000`.
6. `response.output_text` is parsed as JSON and validated against the `LLMComplaintAnalysis` Pydantic model.
7. Category, priority, and department values are normalized against the allowed enums in `backend/app/schemas.py`.
8. **Node 2 (`_detect_duplicate_node`):** Runs deterministic category + token-overlap (Jaccard) similarity against open incidents.
9. The backend persists the new or updated incident and the complaint record (including `aiRecommendation`) in MongoDB.
10. Administrators review and approve or override the AI recommendation in the Admin interface.

### AI Failure & Fallback Handling
- If `ADAPTION_API_KEY` is missing, the Adaption API request raises an exception, or `response.output_text` fails JSON/Pydantic validation:
  - The complaint submission is **still preserved** in MongoDB.
  - The system applies deterministic category-to-department mapping (`CATEGORY_TO_DEPARTMENT`).
  - `aiStatus` is explicitly set to `"failed"` with `aiError` recorded, and the summary is prefixed with `[AI Unavailable - Manual Review Required]` or `[AI Processing Failed - Manual Review Required]`.
  - Fallback recommendations are never presented as AI-generated, ensuring an AI outage never blocks campus complaint submission.

---

## F. Technology Stack

| Layer | Technologies Used |
| --- | --- |
| **Frontend** | React 19, Vite 7, JavaScript (ES Modules), Tailwind CSS 4, React Router 7, Axios, Lucide React |
| **Backend** | Python 3.13, FastAPI, Pydantic, Pydantic Settings, Uvicorn |
| **Database** | MongoDB Atlas, PyMongo |
| **AI & Workflow** | Adaption Labs API, `deepseek-v4-flash`, Adaption Python SDK (`adaption`), LangGraph |
| **Authentication & Security** | JWT (`PyJWT`), `bcrypt` password hashing, Role-Based Access Control (`student`, `admin`) |

---

## G. System Architecture

```mermaid
flowchart TD
    U[Student / Admin] --> FE[React 19 + Vite Frontend]
    FE --> API[FastAPI Backend]
    API --> AUTH[JWT Auth, RBAC & Request Validation]
    AUTH --> DB[(MongoDB Atlas Persistence)]
    DB --> LG[LangGraph Triage Workflow]
    LG --> AI[Adaption Labs Responses API - deepseek-v4-flash]
    AI -->|Valid JSON| VAL[Pydantic Validation - LLMComplaintAnalysis]
    AI -->|Missing Key / API Error / Invalid JSON| FB[Deterministic Category-to-Department Fallback - aiStatus: failed]
    VAL --> DUP[Deterministic Duplicate Detection]
    FB --> DUP
    DUP --> INC[Incident Creation or Linking in MongoDB]
    INC --> ADM[Admin Review & Approval / Override]
    ADM --> UPD[Incident Status Updates & Timeline]
    UPD --> TRK[Student Progress Tracking & Notifications]
```

---

## H. Local Installation and Setup

### Prerequisites
- **Python** 3.11+ (tested on Python 3.13)
- **Node.js** 20+ and **npm** 10+
- **MongoDB Atlas** account (or reachable MongoDB instance)
- **Adaption Labs API key**

### 1. Backend Setup (`backend/`)

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
Copy-Item .env.example .env
```

Edit `backend/.env` and provide your own values (variable names match `backend/app/config.py`):

```env
MONGODB_URL=mongodb+srv://<username>:<password>@<cluster-url>/?retryWrites=true&w=majority&appName=CampusFlow
MONGODB_DATABASE=campusflow

JWT_SECRET_KEY=replace-with-a-long-random-secret
JWT_ALGORITHM=HS256
JWT_EXPIRE_MINUTES=1440

CORS_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
UPLOAD_DIR=uploads

SEED_DEMO_USERS=true
DEMO_ADMIN_EMAIL=admin@campusflow.edu
DEMO_ADMIN_PASSWORD=Admin@123
DEMO_STUDENT_EMAIL=student@campusflow.edu
DEMO_STUDENT_PASSWORD=Student@123

ADAPTION_API_KEY=your-adaption-api-key
ADAPTION_MODEL=deepseek-v4-flash
```

Start the FastAPI backend on port `8000`:

```powershell
.\.venv\Scripts\uvicorn.exe app.main:app --reload --port 8000
```

Run backend automated tests (uses `mongomock` and mocked Adaption client):

```powershell
.\.venv\Scripts\python.exe -m pytest tests -v
```

### 2. Frontend Setup (`frontend/`)

Open a **second terminal**:

```powershell
cd frontend
npm install
Copy-Item .env.example .env
npm run dev
```

Ensure `frontend/.env` points to your local backend:

```env
VITE_API_BASE_URL=http://localhost:8000
VITE_USE_MOCKS=false
```

Vite serves the local development frontend at `http://localhost:5173`.

### 3. API Documentation (Swagger UI)
Once the backend is running, inspect and test all endpoints interactively at:

`http://localhost:8000/docs`

---

## I. Important Notes for Evaluators

- Use the **Try Demo** button in the top navigation bar for the quickest login experience.
- **Admin** (`admin@campusflow.edu`) and **Student** (`student@campusflow.edu`) accounts provide separate dashboards and role-restricted actions.
- The **Admin** account reviews and manages all complaints and shared incidents.
- The **Student** account submits new complaints and tracks their progress.
- AI recommendations are advisory and require administrative approval or override.
- Multiple duplicate complaints may be linked to a single shared incident while keeping each individual complaint intact.
- Demo credentials are intended for hackathon evaluation only; running the project locally requires valid `MONGODB_URL` and `ADAPTION_API_KEY` values in `backend/.env`.

---

## J. Project Scope and Future Enhancements

### Implemented in Current MVP
- Two-role React + Vite SPA (`student` and `admin`) with **Try Demo** modal and credential pre-fill.
- FastAPI REST API with JWT authentication, bcrypt hashing, and RBAC.
- MongoDB Atlas persistence (`users`, `complaints`, `incidents`, `ai_decisions`, `notifications`).
- LangGraph 2-node triage workflow using Adaption Labs Responses API (`deepseek-v4-flash`) and deterministic duplicate detection.
- Local file storage (`backend/uploads/`) for complaint attachments and resolution evidence.

### Planned / Future Enhancements
- Dedicated department-level **Operator** role and `/api/assignments/*` technician dispatch workflow.
- Cloud object storage (S3-compatible) for attachments and evidence.
- Redis caching, rate limiting, and background SLA escalation workers.
- Real-time WebSocket/SSE notifications and email/SMS alerts.
- Embedding-based semantic duplicate clustering.
