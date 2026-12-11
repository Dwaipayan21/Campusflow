# CampusFlow

CampusFlow is a React/Vite campus complaint-management and incident-resolution frontend. It lets students report campus problems and lets campus administrators review complaints, shared incidents, AI triage recommendations, resolution progress, evidence, verification, and reopening.

This repository currently contains the frontend interaction layer and an in-memory mock adapter for local demonstrations. It does **not** currently contain a FastAPI backend, MongoDB models, LangGraph workflow, or TrueFoundry integration. API routes in this repository are an agreed frontend contract and are marked as proposed in `docs/api-assumptions.md`; they are not evidence that a backend is implemented.

## Project Overview

CampusFlow improves campus operations by distinguishing:

- **Complaint:** One individual report submitted by a student.
- **Shared incident:** One campus-wide or location-wide problem that may group several related complaints.

The intended AI workflow summarizes complaint text, extracts category/location, identifies likely duplicates, recommends incident grouping, estimates priority, and recommends a responsible department. AI outputs are recommendations. An Admin approves or overrides the final category, priority, and department. The frontend contains no direct LLM or AI SDK integration; AI processing must remain in the backend.

### Primary Users

| Role | Purpose |
| --- | --- |
| Student | Register, submit and track complaints, view linked incidents, receive notifications, and interact with resolution outcomes |
| Admin | Review complaints and AI recommendations, manage incidents, update status, add progress notes, resolve incidents, verify/reopen resolution, and monitor analytics |

## Current Implementation Status

| Area | Status | Summary |
| --- | --- | --- |
| Frontend UI | **Completed** | React pages and role layouts are implemented for both roles |
| Local mock application | **Completed** | Development-only in-memory data supports login, dashboards, complaints, incidents, notifications, and actions |
| Authentication UI and token flow | **Needs Integration** | Frontend flow exists; no backend authentication implementation is present |
| Student features | **Partially Completed** | Submission/history/detail, attachment validation, incident linking and notifications exist in UI/mock mode |
| Admin features | **Partially Completed** | Dashboards and incident actions exist in UI/mock mode |
| Backend API | **Not Started in this repository** | No FastAPI project or routes are present |
| MongoDB persistence | **Not Started in this repository** | No database models or connection code are present |
| LangGraph workflow | **Not Started** | No LangGraph package or workflow graph is present |
| TrueFoundry integration | **Not Started** | No gateway client or credential configuration is present |
| End-to-end integration | **Not Started** | Frontend service calls assume routes that do not exist in this repository |
| Notifications | **Needs Integration** | UI and mock polling exist; real delivery/push/WebSocket behavior is absent |
| Production build | **Verified** | `npm run build` succeeds |
| Lint | **Verified** | `npm run lint` succeeds |

### Verified

- Responsive React application with role-based route guards.
- Two roles: `student` and `admin`.
- Mock login and registration.
- Student complaint submission and local attachment metadata.
- Student complaint history and detail pages.
- Student AI recommendation display.
- Admin all-complaint and incident views.
- Admin dashboard, escalation and AI decision views.
- Mock incident approval/override, status updates, progress notes, resolution, verification and reopening.
- Notification polling every 30 seconds.
- Privacy and terms pages.

### Not Verified as Working End-to-End

- Real registration/login/token validation.
- Server-side role authorization.
- Database persistence.
- Real file upload storage.
- AI processing or duplicate detection.
- Incident clustering.
- Notification creation and delivery.
- Cross-device/cross-session state.
- Backend evidence storage/download.

## Technology Stack

### Implemented

| Technology | Use |
| --- | --- |
| React 19 | UI and application state |
| Vite | Development server and production bundling |
| React Router 7 | Routing and route guards |
| Tailwind CSS 4 | Styling integration |
| Axios | HTTP API client |
| Lucide React | Icons |
| JavaScript ES modules | Application source |
| localStorage | Access-token storage |
| ESLint | Source linting |

Custom CSS variables and reusable component styles are in `src/index.css` and `src/styles/tokens.css`.

### Planned, Not Implemented

| Technology | Intended Use |
| --- | --- |
| FastAPI | Backend REST APIs and orchestration |
| Python | Backend and AI workflow implementation |
| MongoDB | Users, complaints, incidents, AI results and notification persistence |
| LangGraph | Multi-step agent workflow orchestration |
| TrueFoundry AI Gateway | Secure access to an LLM |

Do not add or configure these technologies until the backend module and API contract are established.

## Architecture

```mermaid
flowchart LR
    U[Student or Admin browser] --> FE[React 19 and Vite frontend]
    FE --> AC[Axios API client]
    AC -->|USE_MOCKS=false| API[Planned FastAPI backend]
    AC -->|USE_MOCKS=true| MOCK[In-memory mockStore]
    API --> DB[(Planned MongoDB)]
    API --> LG[Planned LangGraph workflow]
    LG --> TF[Planned TrueFoundry AI Gateway]
    TF --> LG
    LG --> API
```

The frontend does not contain a server implementation. With `VITE_USE_MOCKS=true` in development, service modules bypass Axios and mutate `src/mocks/mockStore.js`. Mock state is not durable across reloads or devices.

## Repository Structure

```text
CampusFlow/
├── .env.example                 # Frontend environment variable template
├── README.md                    # Project handover document
├── docs/
│   └── api-assumptions.md       # Proposed API contract and role migration notes
├── public/
│   └── favicon.svg
├── src/
│   ├── App.jsx                  # Router tree and providers
│   ├── main.jsx                 # React entry point
│   ├── index.css                # Global styles
│   ├── components/
│   │   ├── common/              # Reusable UI components
│   │   ├── layout/              # Public, application and role layouts
│   │   └── notifications/       # Notification bell
│   ├── constants/
│   │   ├── domain.js            # Categories, priorities, departments, attachment limits
│   │   └── routes.js            # Route definitions
│   ├── context/
│   │   ├── AuthContext.jsx
│   │   ├── NotificationContext.jsx
│   │   └── *ContextValue.js
│   ├── hooks/
│   │   ├── useAuth.js
│   │   └── useNotifications.js
│   ├── mocks/mockStore.js       # In-memory users, complaints, incidents and notifications
│   ├── pages/
│   │   ├── Landing/Login/Register/Privacy/Terms
│   │   ├── student/             # Student dashboard, submit complaint and detail
│   │   ├── admin/               # Admin dashboard, complaints and incidents
│   │   └── common/              # Notifications and profile
│   ├── routes/
│   │   ├── ProtectedRoute.jsx
│   │   └── PublicOnlyRoute.jsx
│   ├── services/
│   │   ├── apiClient.js         # Axios instance, auth header and error handling
│   │   ├── authService.js
│   │   ├── complaintService.js
│   │   ├── incidentService.js
│   │   ├── adminService.js
│   │   └── notificationService.js
│   ├── styles/tokens.css
│   └── utils/
│       ├── format.js
│       ├── roleRoutes.js
│       └── tokenStorage.js
├── eslint.config.js
├── vite.config.js               # React/Tailwind plugins and `@` alias
└── package.json
```

There is no `backend/`, `server/`, `api/`, `database/`, `requirements.txt`, Python module, or MongoDB schema in the inspected repository.

## Routing

| Path | Role | Purpose |
| --- | --- | --- |
| `/` | Public | Landing page |
| `/login` | Public-only | Login |
| `/register` | Public-only | Registration |
| `/privacy` | Public | Privacy |
| `/terms` | Public | Terms |
| `/student` | Student | Complaint dashboard |
| `/student/complaints/new` | Student | Create complaint |
| `/student/complaints/:id` | Student | Complaint and linked incident detail |
| `/student/notifications` | Student | Notifications |
| `/student/profile` | Student | Profile |
| `/admin` | Admin | Admin dashboard |
| `/admin/complaints` | Admin | All complaints |
| `/admin/incidents` | Admin | Shared incidents |
| `/admin/incidents/:id` | Admin | AI recommendations and incident management |
| `/admin/escalations` | Admin | High/critical/reopened incidents |
| `/admin/notifications` | Admin | Notifications |
| `/admin/profile` | Admin | Profile |

Unknown routes redirect to `/`. Authenticated users attempting an unavailable role route are redirected to their role home route.

## Authentication and Authorization

The frontend:

- Stores the access token in `localStorage` under `campusflow_access_token`.
- Adds `Authorization: Bearer <token>` to Axios requests.
- Calls `GET /api/auth/me` on initialization when a token exists.
- Clears the token and redirects to login on a frontend-intercepted `401`.
- Hides routes using `ProtectedRoute` role checks.

Mock authentication accepts known mock email addresses and creates mock tokens.

Important limitations:

- The public registration form allows the user to select `student` or `admin`. The backend must prevent unapproved public Admin registration.
- Frontend role guards are UI controls, not security boundaries.
- The backend must independently verify identity and role.
- No refresh-token implementation, account verification, password reset, CSRF policy, or server-side session policy is present.

## Student Features

### Implemented in UI and mock mode

- Account registration and login.
- Complaint submission with title, category, location, description and optional attachment.
- Title at least 5 characters, location required, description at least 15 characters.
- JPEG, PNG, WebP or PDF attachments, maximum 5 MB.
- Complaint history and summary counts.
- Complaint detail and AI recommendation display.
- Linked incident status and timeline.
- Notification list/read state and 30-second polling.
- Student-side resolution verification/reopening controls.

### Not implemented

- Server-side persistence.
- Real attachment storage/download.
- Real-time AI processing updates.
- Backend-verified complaint ownership.
- Notification preferences or push notifications.
- Formal student resolution-verification policy.

Mock login accounts:

| Role | Email | Password |
| --- | --- | --- |
| Student | `student@campusflow.edu` | Any non-empty value |
| Admin | `admin@campusflow.edu` | Any non-empty value |

## Admin Features

### Implemented in UI and mock mode

- Operations dashboard summary.
- All complaints and incidents.
- Escalation view.
- AI recommendation and decision audit views.
- Approve or override category, priority and department.
- Update status to pending review, in progress or resolved.
- Add progress notes.
- Resolve an incident with a resolution note.
- Attach a mock evidence filename.
- Verify or reopen an incident.
- View linked complaints, affected-user counts and timelines.

### Not implemented

- Server-side analytics/persistence.
- Real AI decision records.
- Real evidence storage/download.
- Backend authorization.
- Admin audit-log persistence.
- Multi-admin approval policy.

## Database Structure and Complaint/Incident Model

The mock data suggests these structures.

### User

```text
id
name
email
role = student | admin
createdAt
```

### Complaint

```text
id
title
description
category
location
status
studentId
studentName
incidentId
attachments
aiRecommendation
timeline
createdAt
updatedAt
```

Observed status values include `ai_processing`, `linked_to_incident`, `pending_review`, `in_progress`, `resolved`, `verified`, and `reopened`.

### Shared Incident

```text
id
title
category
location
status
priority
department
affectedUsersCount
linkedComplaints
aiRecommendation
isAiApproved
adminNotes
resolutionNote
evidenceFileNames
timeline
createdAt
updatedAt
```

MongoDB collections and exact backend schemas remain to be defined. The relationship is likely complaint-to-incident, with each complaint optionally referencing an incident.

## AI Agent and Workflow

### Intended Workflow

```mermaid
sequenceDiagram
    participant S as Student
    participant FE as React Frontend
    participant API as Planned FastAPI
    participant DB as Planned MongoDB
    participant LG as Planned LangGraph
    participant TF as Planned TrueFoundry
    participant A as Admin

    S->>FE: Submit complaint
    FE->>API: POST /api/complaints
    API->>DB: Persist complaint
    API->>LG: Start triage workflow
    LG->>TF: Request structured AI analysis
    TF-->>LG: Analysis result
    LG->>LG: Extract, summarize, find duplicates, estimate priority, recommend department
    LG-->>API: Structured recommendation
    API->>DB: Store complaint and recommendation
    API-->>FE: Complaint status and recommendation
    A->>FE: Review recommendation
    FE->>API: Approve or override recommendation
    API->>DB: Persist final values and audit record
```

| Step | Frontend | Backend | AI |
| --- | --- | --- | --- |
| Submit complaint | Implemented/mocked | Not implemented | None |
| Save complaint | Proposed API call | Missing | None |
| Extract/analyze | Not implemented | Missing | Planned |
| Find duplicates | Mock display only | Missing | Planned |
| Recommend grouping | Mock display only | Missing | Planned |
| Estimate priority | Mock display only | Missing | Planned |
| Recommend department | Mock display only | Missing | Planned |
| Store AI result | Proposed contract | Missing | Backend responsibility |
| Admin approval/override | Implemented/mocked | Missing | AI has no final authority |

LangGraph and TrueFoundry are planned architecture names, not integrated libraries or services in the current repository.

## API Contract

The routes below are proposals documented in `docs/api-assumptions.md`. No backend endpoint implementation is present here.

### Authentication

| Method | Endpoint | Purpose | Auth |
| --- | --- | --- | --- |
| POST | `/api/auth/register` | Create account | No |
| POST | `/api/auth/login` | Create access token | No |
| GET | `/api/auth/me` | Return current user | Bearer |
| POST | `/api/auth/logout` | End session | Bearer |

Assumed shapes:

- Register: `{ name, email, password, role }`
- Login: `{ email, password }`
- Auth: `{ accessToken, tokenType, user }`

### Complaints

| Method | Endpoint | Purpose | Auth |
| --- | --- | --- | --- |
| POST | `/api/complaints` | Submit complaint | Student |
| GET | `/api/complaints/my` | List current student's complaints | Student |
| GET | `/api/complaints/{id}` | Get complaint and timeline | Student/Admin |
| GET | `/api/complaints` | List all complaints | Admin |

Complaint creation accepts JSON or `multipart/form-data`. JSON fields are `title`, `description`, `category`, and `location`. Multipart also accepts `attachment`.

### Incidents

| Method | Endpoint | Purpose | Auth |
| --- | --- | --- | --- |
| GET | `/api/incidents` | List incidents | Admin |
| GET | `/api/incidents/{id}` | Get incident detail | Student/Admin |
| GET | `/api/incidents/{id}/timeline` | Get timeline | Student/Admin |
| PATCH | `/api/incidents/{id}/status` | Update status and optional progress note | Admin |
| POST | `/api/incidents/{id}/resolve` | Resolve and optionally upload evidence | Admin |
| POST | `/api/incidents/{id}/verify` | Verify resolution | Proposed Admin/Student UI currently calls it |
| POST | `/api/incidents/{id}/reopen` | Reopen resolution | Proposed Admin/Student UI currently calls it |

Status updates accept `{ status, progressNote? }`. Resolution accepts multipart `resolutionNote` and optional `evidence`. Verification accepts `{ comment? }`. Reopening accepts `{ reason }`.

### Admin

| Method | Endpoint | Purpose | Auth |
| --- | --- | --- | --- |
| GET | `/api/admin/dashboard` | Dashboard metrics | Admin |
| GET | `/api/admin/escalations` | High/critical/reopened incidents | Admin |
| POST | `/api/admin/incidents/{id}/approve` | Approve or override AI triage | Admin |
| GET | `/api/admin/ai-decisions` | AI decision records | Admin |

Approval accepts `{ category, priority, department, overrideReason? }`.

### Notifications

| Method | Endpoint | Purpose | Auth |
| --- | --- | --- | --- |
| GET | `/api/notifications` | List current-user notifications | Authenticated |
| PATCH | `/api/notifications/{id}/read` | Mark notification read | Authenticated |

The API assumptions document says the old operator role and `/api/assignments/*` workflow were removed. Those endpoints must not be reintroduced.

## Departments

- IT Department
- Electrical Department
- Plumbing Department
- Housekeeping Department
- Maintenance Department
- Campus Security

Departments remain categorization and routing values; they are not users or roles.

## Notifications

The frontend provider loads notifications only when authenticated, polls every 30 seconds, shows unread count, and marks notifications read. No server-sent events, WebSocket, email, SMS, or push implementation exists.

## File Uploads

The complaint form validates JPEG, PNG, WebP or PDF files up to 5 MB and sends them as multipart data in real API mode. The incident resolver sends a resolution note and optional evidence file as multipart data.

Actual upload validation, malware scanning, storage, signed URLs and download authorization require backend implementation.

## Environment and Setup

### Prerequisites

- Node.js 20 or newer.
- npm 10 or newer.
- A planned FastAPI backend for real API mode.
- MongoDB and backend AI credentials only when those services are implemented.

### Frontend Installation

```bash
cd /path/to/CampusFlow
npm install
Copy-Item .env.example .env
```

On Unix-like shells, use `cp .env.example .env`.

Frontend variables:

| Variable | Purpose | Example |
| --- | --- | --- |
| `VITE_API_BASE_URL` | FastAPI backend base URL | `http://localhost:8000` |
| `VITE_USE_MOCKS` | Enables mock adapter only in development | `true` |

Mock mode requires both `npm run dev` and `VITE_USE_MOCKS=true`; mock behavior is excluded from production builds.

### Run

```bash
npm run dev
npm run lint
npm run build
npm run preview
```

Vite normally serves at `http://localhost:5173`; the exact port is reported by Vite. The production bundle is generated in `dist/`.

No backend setup or start command can be documented until the FastAPI repository/module is added or connected. `http://localhost:8000` is only a frontend assumption.

## Known Issues and Pending Work

1. **No backend repository implementation:** real API actions fail without a separate compatible FastAPI server.
2. **All API endpoints are assumptions:** route names and payloads are not verified against a backend.
3. **Mock state is ephemeral:** submissions and actions do not survive reload or work across devices.
4. **Public registration can select Admin:** this is a role-elevation risk for a real backend.
5. **Student UI exposes verification/reopening:** policy is ambiguous and must be enforced backend-side.
6. **Complaint visibility is mock-compatible only:** server-side ownership and role isolation are unverified.
7. **Token handling has no refresh or secure-cookie policy:** localStorage token storage needs a threat model.
8. **Attachment handling is not persistent:** only mock metadata/filenames are stored.
9. **No AI implementation:** no summary, duplicate detection, grouping, priority or department automation exists.
10. **No database implementation:** no durable users, complaints, incidents or audit records exist.
11. **No notifications backend:** polling cannot receive newly created events.
12. **No end-to-end tests:** API, role and status differences are unverified.
13. **Potential inconsistent resolved statuses:** source uses `resolved`, `verified`, `completed`, and `reopened`.
14. **No Operator implementation remains:** only historical cleanup is documented; no operator code exists.

## Development Roadmap

### Phase 1 — Stabilise the Existing Application

- Confirm and implement the FastAPI backend/API contract.
- Replace public Admin registration with secure provisioning.
- Standardize status enums.
- Decide Student versus Admin verification/reopening authorization.
- Test the existing frontend build and lint baseline.

### Phase 2 — Complete Complaint Management

- Implement durable MongoDB users and complaints.
- Implement server-side ownership.
- Add real multipart upload storage.
- Verify history/detail retrieval and status transitions.
- Link complaints to shared incidents.

### Phase 3 — Complete AI Integration

- Implement LangGraph orchestration.
- Integrate TrueFoundry.
- Generate structured summary/location/category.
- Implement duplicate detection and grouping.
- Persist priority and department recommendations.

### Phase 4 — Complete Incident Management

- Implement durable incidents and linked complaint relationships.
- Implement approval/override audit records.
- Implement status updates, progress history and evidence storage.
- Implement verification/reopening policy.
- Add notification creation.

### Phase 5 — Testing and Final Integration

- Test Student and Admin role isolation.
- Test mock and real API modes.
- Test multipart uploads and AI failure behavior.
- Add end-to-end complaint/incident workflows.
- Test responsive layouts and error states.
- Prepare a reproducible hackathon demo.

## Team Responsibilities

| Team Member | Responsibility |
| --- | --- |
| Dwaipayan Barui | Backend and database |
| Rounak Dasgupta | Frontend development |
| Swagata Debnath | LangGraph agent workflow and full-stack integration |
| Saket Govindam Shaw | TrueFoundry and AI integration |

Keep module boundaries clear:

- Rounak owns React pages, components and frontend API calls.
- Dwaipayan owns FastAPI routes, MongoDB models and persistence.
- Swagata owns LangGraph orchestration and backend workflow coordination.
- Saket owns TrueFoundry gateway configuration and LLM prompting/structured responses.

API contract changes require frontend/backend coordination. AI credentials belong only in backend or gateway configuration, never in React or `VITE_*` variables.

## Development Commands

```bash
npm install
npm run dev
npm run lint
npm run build
npm run preview
```

The repository currently does not define test scripts.

## Security and Secrets

- Never commit access tokens, passwords, MongoDB credentials or TrueFoundry keys.
- `VITE_*` values are publicly visible in the frontend bundle.
- Keep AI gateway credentials on the backend or in the TrueFoundry environment.
- Use CORS allowlists for the deployed frontend origin.
- Enforce role authorization on every backend endpoint.
- Validate file metadata and content on the backend.

## Instructions for Future AI Assistants

- Read this README completely before suggesting or implementing changes.
- Treat this README as project context, not proof that every feature currently works.
- Inspect the actual source code before modifying anything.
- Preserve the existing React/Vite architecture unless a necessary change requires otherwise.
- Avoid rebuilding working frontend features unnecessarily.
- Avoid introducing dependencies unless they solve a demonstrated need.
- Maintain exactly two product roles: `student` and `admin`.
- Do not reintroduce the `operator` role, operator dashboard, assignments or assignment workflow.
- Keep departments as categorization and routing values, not accounts or roles.
- Keep AI processing in the backend. Do not put LangGraph or TrueFoundry credentials in React.
- Never expose API credentials or secrets in frontend code or `VITE_*` variables.
- Keep frontend and backend API contracts synchronized in `src/services/` and `docs/api-assumptions.md`.
- Clearly identify relevant files and backend coordination before major changes.
- Avoid modifying another team member's module unnecessarily.
- Explain required backend/frontend coordination.
- Use mock mode only for local frontend verification.
- Test changes and report exactly what was changed.
- Never claim a feature works end-to-end without verifying frontend and backend together.
- Update this README whenever architecture, features or development status changes.

### Recommended Continuation Procedure

1. Read this README.
2. Inspect the relevant source files.
3. Check the current Git status and branch before making changes.
4. Identify the next highest-priority incomplete task.
5. Implement incrementally.
6. Update or add focused tests where supported.
7. Run `npm run lint` and `npm run build` for frontend changes.
8. Update this README after architecture or status changes.
