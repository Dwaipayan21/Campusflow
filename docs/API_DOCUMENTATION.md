# CampusFlow — API Documentation & Contract (Planned)

> **Status:** Proposed contract derived from `frontend/src/services/*.js` and `docs/api-assumptions.md`. No FastAPI routes are implemented yet.
> **Owners:** Dwaipayan Barui (Backend) & Rounak Dasgupta (Frontend).

## 1. Conventions

- **Base URL:** `VITE_API_BASE_URL` (default `http://localhost:8000`)
- **Auth Header:** `Authorization: Bearer <accessToken>`
- **Error Response Shape:** `{ "detail": "string", "message": "string", "code": "string" }`
- **Timestamps:** ISO-8601 UTC strings (`YYYY-MM-DDTHH:MM:SSZ`)
- **Active MVP Roles:** `"student" | "admin"`

## 2. Authentication (`/api/auth/*`)

| Method | Endpoint | Auth | Request | Response | Notes |
| --- | --- | --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Public | `{ name, email, password, role }` | `{ accessToken, tokenType, user }` | **Security rule:** Backend must reject public `admin` self-registration (force `"student"` or require invite/seed). |
| `POST` | `/api/auth/login` | Public | `{ email, password }` | `{ accessToken, tokenType, user }` | Verifies password hash; returns JWT. |
| `GET` | `/api/auth/me` | Bearer | — | `User` (`{ id, name, email, role, createdAt }`) | Called on app boot. |
| `POST` | `/api/auth/logout` | Bearer | — | `204` or `{ ok: true }` | Optional token blocklist in Redis. |

## 3. Complaints (`/api/complaints/*`)

| Method | Endpoint | Auth | Request | Response | Notes |
| --- | --- | --- | --- | --- | --- |
| `POST` | `/api/complaints` | `student` | JSON `{ title, description, category, location }` OR `multipart/form-data` with optional `attachment` | `{ complaint }` | Validates title (>=5 chars), description (>=15 chars), file type (`jpeg/png/webp/pdf`), size (<=5 MB). Persists with status `ai_processing` and triggers LangGraph triage. |
| `GET` | `/api/complaints/my` | `student` | — | `Complaint[]` | Scoped strictly to `current_user.id`. |
| `GET` | `/api/complaints/{id}` | `student` (owner) / `admin` | — | `Complaint` (with `aiRecommendation`, `timeline`) | Enforce ownership check for students (`403` otherwise). |
| `GET` | `/api/complaints` | `admin` | Optional query filters | `Complaint[]` | Lists all student complaints. |

## 4. Incidents (`/api/incidents/*`)

| Method | Endpoint | Auth | Request | Response | Notes |
| --- | --- | --- | --- | --- | --- |
| `GET` | `/api/incidents` | `admin` | — | `Incident[]` | Lists shared incidents. |
| `GET` | `/api/incidents/{id}` | `admin` / `student` (if linked) | — | `Incident` (with `linkedComplaints`, `aiRecommendation`, `adminNotes`, `resolutionNote`, `evidenceFileNames`, `timeline`) | Students should only view incidents linked to their own complaints. |
| `GET` | `/api/incidents/{id}/timeline` | `admin` / `student` (if linked) | — | `{ incidentId, events: TimelineEvent[] }` | Reads from `incident_updates`. |
| `PATCH` | `/api/incidents/{id}/status` | `admin` | `{ status, progressNote? }` | `Incident` | `status` in `"pending_review" \| "in_progress" \| "resolved"`. |
| `POST` | `/api/incidents/{id}/resolve` | `admin` | `multipart/form-data` (`resolutionNote`, optional `evidence`) | `Incident` | Marks `resolved`, stores evidence in S3, notifies linked complainants. |
| `POST` | `/api/incidents/{id}/verify` | `student` (owner of linked complaint) or `admin` | `{ comment? }` | `Incident` | Transitions `resolved` -> `verified`. Policy must be enforced server-side. |
| `POST` | `/api/incidents/{id}/reopen` | `student` (owner of linked complaint) or `admin` | `{ reason }` | `Incident` | Transitions `resolved` \| `verified` -> `reopened`, creates escalation/notification. |

## 5. Admin (`/api/admin/*`)

| Method | Endpoint | Auth | Request | Response | Notes |
| --- | --- | --- | --- | --- | --- |
| `GET` | `/api/admin/dashboard` | `admin` | — | `{ totalComplaintsCount, activeIncidentsCount, pendingIncidentsCount, resolvedIncidentsCount, highPriorityIncidentsCount, pendingAiReviewsCount }` | May be short-cached in Redis (e.g., 30s). |
| `GET` | `/api/admin/escalations` | `admin` | — | `Incident[]` | High/critical/reopened/SLA-breached incidents. |
| `POST` | `/api/admin/incidents/{id}/approve` | `admin` | `{ category?, priority, department, overrideReason? }` | `Incident` | Approves or overrides AI triage; logs `ai_decisions` & `incident_updates`. |
| `GET` | `/api/admin/ai-decisions` | `admin` | — | `AiDecisionRecord[]` | Returns AI recommendation & admin override history. |

## 6. Notifications (`/api/notifications/*`)

| Method | Endpoint | Auth | Request | Response | Notes |
| --- | --- | --- | --- | --- | --- |
| `GET` | `/api/notifications` | Bearer | — | `NotificationItem[]` | Polled every 30s by frontend `NotificationContext`. |
| `PATCH` | `/api/notifications/{id}/read` | Bearer | — | `NotificationItem` | Ownership-checked (`userId == current_user.id`). |
