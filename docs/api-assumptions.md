# CampusFlow Frontend API Assumptions

All endpoints below are proposed and awaiting backend confirmation.

## Two-Role Architecture Change Note (Backend Coordination)
The separate `operator` role and `/api/assignments/*` workflow have been removed from the frontend.
- Removed frontend dependencies on:
  - `GET /api/assignments/my`, `GET /api/assignments/{id}`
  - `POST /api/incidents/{id}/assign`
  - `POST /api/assignments/{id}/accept`, `POST /api/assignments/{id}/reject`
  - `PATCH /api/assignments/{id}/status`, `POST /api/assignments/{id}/complete`
  - `GET /api/admin/operators`
- Added/updated Admin incident management endpoints:
  - `POST /api/admin/incidents/{id}/approve`: now accepts `{ category, priority, department, overrideReason? }`.
  - `PATCH /api/incidents/{id}/status`: accepts `{ status, progressNote? }` where `status` is `"pending_review" | "in_progress" | "resolved"`.
  - `POST /api/incidents/{id}/resolve`: accepts `multipart/form-data` (`resolutionNote`, optional `evidence` file), returns updated `Incident`.

## General
- Base URL: `VITE_API_BASE_URL` (default `http://localhost:8000`).
- Auth header: `Authorization: Bearer <accessToken>`.
- Error payload: `{ detail?: string, message?: string, code?: string }`.
- Timestamps: ISO-8601 UTC strings (e.g., `2026-12-11T10:30:00Z`).
- Roles: `"student" | "admin"`.

## Auth (`/api/auth/*`)
- `POST /api/auth/register`: accepts `{ name, email, password, role }`, returns `{ accessToken, tokenType, user }`.
- `POST /api/auth/login`: accepts `{ email, password }`, returns `{ accessToken, tokenType, user }`.
- `GET /api/auth/me`: returns `User` (`{ id, name, email, role, createdAt }`).
- `POST /api/auth/logout`: returns `204` or `{ ok: true }`.

## Complaints (`/api/complaints/*`)
- `POST /api/complaints`: accepts `multipart/form-data` when `attachment` file is present (`title`, `description`, `category`, `location`, optional `attachment`), or JSON when no file is attached. Returns `{ complaint }`.
- `GET /api/complaints/my`: returns `Complaint[]`.
- `GET /api/complaints/{id}`: returns `Complaint` including `aiRecommendation` (nullable while `ai_processing`) and `timeline`.
- `GET /api/complaints`: admin list of all student complaints, returns `Complaint[]`.

## Incidents (`/api/incidents/*`)
- `GET /api/incidents`: returns `Incident[]`.
- `GET /api/incidents/{id}`: returns `Incident` including `linkedComplaints`, `aiRecommendation`, `adminNotes`, `resolutionNote`, and `evidenceFileNames`.
- `GET /api/incidents/{id}/timeline`: returns `{ incidentId, events: TimelineEvent[] }`.
- `PATCH /api/incidents/{id}/status`: accepts `{ status, progressNote? }`, returns updated `Incident`.
- `POST /api/incidents/{id}/resolve`: accepts `multipart/form-data` (`resolutionNote`, optional `evidence` file), returns updated `Incident`.
- `POST /api/incidents/{id}/verify`: accepts `{ comment? }`, returns updated `Incident`.
- `POST /api/incidents/{id}/reopen`: accepts `{ reason }`, returns updated `Incident`.

## Admin (`/api/admin/*`)
- `GET /api/admin/dashboard`: returns `{ totalComplaintsCount, activeIncidentsCount, pendingIncidentsCount, resolvedIncidentsCount, highPriorityIncidentsCount, pendingAiReviewsCount }`.
- `GET /api/admin/escalations`: returns `Incident[]`.
- `POST /api/admin/incidents/{id}/approve`: accepts `{ category, priority, department, overrideReason? }`, returns updated `Incident`.
- `GET /api/admin/ai-decisions`: returns `AiDecisionRecord[]`.

## Notifications (`/api/notifications/*`)
- `GET /api/notifications`: returns `NotificationItem[]`.
- `PATCH /api/notifications/{id}/read`: returns updated `NotificationItem`.
