# CampusFlow — MongoDB Database Design (Planned)

> **Status:** Planned. No MongoDB models or connection code exist in the repository yet.
> **Owner:** Swagata Debnath (Team Leader & Database Lead), integrated with Dwaipayan Barui (Backend).

## 1. Design Principles

1. **MongoDB is the permanent source of truth**; Redis is never used for durable application records.
2. **Preserve every original complaint** as its own document in `complaints` even when grouped into a shared `incident`.
3. **Avoid unbounded embedded arrays**: timelines/updates, notifications, attachments, and audit logs live in their own collections (`incident_updates`, `notifications`, `attachments`, `audit_logs`) rather than growing infinitely inside `incidents` or `complaints`.
4. **Human-readable + ObjectId references**: Store MongoDB `_id` (`ObjectId`) for joins/indexes and optional display codes (`CMP-1041`, `INC-204`, `DEC-901`) to match the existing frontend UI.

## 2. Entity Relationship Overview

```mermaid
erDiagram
    users ||--o{ complaints : submits
    users ||--o{ notifications : receives
    users ||--o{ audit_logs : triggers
    departments ||--o{ incidents : owns
    locations ||--o{ complaints : occurs_at
    locations ||--o{ incidents : located_at
    incidents ||--o{ complaints : groups
    incidents ||--o{ incident_updates : tracks
    incidents ||--o{ assignments : delegates
    incidents ||--o{ escalations : triggers
    incidents ||--o{ ai_decisions : evaluated_by
    complaints ||--o{ ai_decisions : analyzed_by
    complaints ||--o{ attachments : has
    incidents ||--o{ attachments : has_evidence
```

## 3. Collection Specifications

### 3.1 `users`
- **Purpose:** Stores registered students, admins (and future operators).
- **Important Fields:**
  - `_id`: `ObjectId`
  - `userCode`: `string` (unique, e.g., `usr-...`)
  - `name`: `string` (required, min 2)
  - `email`: `string` (required, unique, lowercase)
  - `passwordHash`: `string` (required, bcrypt/argon2)
  - `role`: `enum["student", "admin", "operator"]` (default `"student"`; public registration restricted to `"student"`)
  - `departmentId`: `ObjectId | null` (ref `departments`, for staff/operators)
  - `isActive`: `boolean` (default `true`)
  - `createdAt`, `updatedAt`: `datetime` (UTC)
- **Indexes:** `{ email: 1 }` (unique), `{ role: 1, isActive: 1 }`.

### 3.2 `departments`
- **Purpose:** Canonical campus maintenance/operations departments.
- **Important Fields:**
  - `_id`: `ObjectId`
  - `name`: `string` (unique: `IT Department`, `Electrical Department`, `Plumbing Department`, `Housekeeping Department`, `Maintenance Department`, `Campus Security`)
  - `slug`: `string` (unique)
  - `slaHours`: `object` (e.g., `{ critical: 2, high: 6, medium: 24, low: 72 }`)
  - `contactEmail`: `string`
  - `isActive`: `boolean`
- **Indexes:** `{ name: 1 }` (unique), `{ slug: 1 }` (unique).

### 3.3 `locations`
- **Purpose:** Normalized campus buildings, hostels, floors, and rooms for accurate duplicate grouping.
- **Important Fields:**
  - `_id`: `ObjectId`
  - `building`: `string` (e.g., `Hostel Block B`)
  - `floor`: `string | null` (e.g., `3rd Floor`)
  - `zoneType`: `enum["hostel", "academic", "lab", "common", "other"]`
  - `normalizedKey`: `string` (unique lowercase slug for matching)
- **Indexes:** `{ normalizedKey: 1 }` (unique), `{ building: 1, floor: 1 }`.

### 3.4 `complaints`
- **Purpose:** Immutable record of every individual report submitted by a user.
- **Important Fields:**
  - `_id`: `ObjectId`
  - `complaintCode`: `string` (unique, e.g., `CMP-1041`)
  - `title`: `string` (min 5 chars)
  - `description`: `string` (min 15 chars)
  - `category`: `string` (from `CAMPUS_CATEGORIES`)
  - `locationText`: `string` (user-entered location)
  - `locationId`: `ObjectId | null` (ref `locations`)
  - `status`: `enum["ai_processing", "linked_to_incident", "pending_review", "in_progress", "resolved", "verified", "reopened"]`
  - `studentId`: `ObjectId` (ref `users`, required)
  - `incidentId`: `ObjectId | null` (ref `incidents`)
  - `latestAiDecisionId`: `ObjectId | null` (ref `ai_decisions`)
  - `createdAt`, `updatedAt`: `datetime`
- **Indexes:** `{ complaintCode: 1 }` (unique), `{ studentId: 1, createdAt: -1 }`, `{ incidentId: 1 }`, `{ status: 1, createdAt: -1 }`.

### 3.5 `incidents`
- **Purpose:** Represents a single underlying campus issue grouping 1 or more `complaints`.
- **Important Fields:**
  - `_id`: `ObjectId`
  - `incidentCode`: `string` (unique, e.g., `INC-204`)
  - `title`: `string`
  - `category`: `string`
  - `locationText`: `string`
  - `locationId`: `ObjectId | null` (ref `locations`)
  - `status`: `enum["pending_review", "in_progress", "resolved", "verified", "reopened"]`
  - `priority`: `enum["low", "medium", "high", "critical"]`
  - `departmentId`: `ObjectId | null` (ref `departments`)
  - `departmentName`: `string` (denormalized for fast UI display)
  - `affectedUsersCount`: `number` (maintained atomically when complaints link)
  - `linkedComplaintCount`: `number`
  - `isAiApproved`: `boolean` (default `false`)
  - `slaDeadlineAt`: `datetime | null`
  - `resolutionNote`: `string | null`
  - `resolvedAt`, `verifiedAt`: `datetime | null`
  - `createdAt`, `updatedAt`: `datetime`
- **Indexes:** `{ incidentCode: 1 }` (unique), `{ status: 1, priority: 1, updatedAt: -1 }`, `{ departmentId: 1, status: 1 }`, `{ slaDeadlineAt: 1, status: 1 }`.

### 3.6 `assignments`
- **Purpose:** Tracks operational assignment of an incident to a department/operator (supports Phase 2 operator workflow and MVP department tracking).
- **Important Fields:**
  - `_id`: `ObjectId`
  - `incidentId`: `ObjectId` (ref `incidents`, required)
  - `departmentId`: `ObjectId` (ref `departments`, required)
  - `assignedToUserId`: `ObjectId | null` (ref `users`)
  - `assignedByUserId`: `ObjectId` (ref `users`)
  - `status`: `enum["pending", "accepted", "rejected", "in_progress", "completed"]`
  - `notes`: `string | null`
  - `assignedAt`, `acceptedAt`, `completedAt`: `datetime | null`
- **Indexes:** `{ incidentId: 1, assignedAt: -1 }`, `{ assignedToUserId: 1, status: 1 }`.

### 3.7 `incident_updates`
- **Purpose:** Append-only timeline of status changes, admin progress notes, verifications, and reopenings (replaces unbounded embedded `timeline` / `adminNotes` arrays).
- **Important Fields:**
  - `_id`: `ObjectId`
  - `incidentId`: `ObjectId | null` (ref `incidents`)
  - `complaintId`: `ObjectId | null` (ref `complaints`)
  - `actorUserId`: `ObjectId | null` (ref `users`, `null` for system/AI)
  - `actorName`: `string`
  - `actorRole`: `enum["student", "admin", "operator", "system"]`
  - `eventType`: `enum["complaint_submitted", "ai_processed", "linked_to_incident", "ai_approved", "ai_overridden", "status_changed", "progress_note", "resolved", "verified", "reopened", "escalated"]`
  - `detail`: `string | null`
  - `createdAt`: `datetime`
- **Indexes:** `{ incidentId: 1, createdAt: 1 }`, `{ complaintId: 1, createdAt: 1 }`.

### 3.8 `escalations`
- **Purpose:** Records SLA breaches, critical-priority escalations, or reopened-incident escalations.
- **Important Fields:**
  - `_id`: `ObjectId`
  - `incidentId`: `ObjectId` (ref `incidents`, required)
  - `reason`: `enum["sla_breach", "critical_priority", "reopened", "manual"]`
  - `severity`: `enum["high", "critical"]`
  - `status`: `enum["open", "acknowledged", "resolved"]`
  - `triggeredBy`: `enum["system", "admin"]`
  - `acknowledgedByUserId`: `ObjectId | null`
  - `createdAt`, `resolvedAt`: `datetime | null`
- **Indexes:** `{ incidentId: 1, status: 1 }`, `{ status: 1, createdAt: -1 }`.

### 3.9 `ai_decisions`
- **Purpose:** Immutable audit trail of every AI recommendation and any Admin approval/override.
- **Important Fields:**
  - `_id`: `ObjectId`
  - `decisionCode`: `string` (unique, e.g., `DEC-901`)
  - `complaintId`: `ObjectId` (ref `complaints`, required)
  - `incidentId`: `ObjectId | null` (ref `incidents`)
  - `summary`: `string`
  - `extractedLocation`: `string`
  - `recommendedCategory`: `string`
  - `recommendedPriority`: `enum["low", "medium", "high", "critical"]`
  - `priorityReason`: `string`
  - `recommendedDepartment`: `string`
  - `departmentReason`: `string`
  - `duplicateCandidateIncidentId`: `ObjectId | null`
  - `duplicateConfidence`: `number` (`0.0` to `1.0`)
  - `modelName`: `string`
  - `truefoundryTraceId`: `string | null`
  - `reviewStatus`: `enum["pending", "approved", "overridden"]`
  - `approvedCategory`, `approvedPriority`, `approvedDepartment`: `string | null`
  - `wasOverridden`: `boolean` (default `false`)
  - `overrideReason`: `string | null`
  - `reviewedByUserId`: `ObjectId | null` (ref `users`)
  - `processedAt`, `reviewedAt`: `datetime | null`
- **Indexes:** `{ decisionCode: 1 }` (unique), `{ complaintId: 1 }`, `{ incidentId: 1 }`, `{ reviewStatus: 1, processedAt: -1 }`.

### 3.10 `notifications`
- **Purpose:** Per-user notifications polled by `NotificationContext` (`GET /api/notifications`).
- **Important Fields:**
  - `_id`: `ObjectId`
  - `userId`: `ObjectId` (ref `users`, required)
  - `title`: `string`
  - `message`: `string`
  - `relatedComplaintId`: `ObjectId | null`
  - `relatedIncidentId`: `ObjectId | null`
  - `isRead`: `boolean` (default `false`)
  - `createdAt`: `datetime`
- **Indexes:** `{ userId: 1, isRead: 1, createdAt: -1 }`.

### 3.11 `attachments`
- **Purpose:** Metadata for complaint attachments and incident resolution evidence stored in S3-compatible object storage.
- **Important Fields:**
  - `_id`: `ObjectId`
  - `ownerUserId`: `ObjectId` (ref `users`)
  - `complaintId`: `ObjectId | null`
  - `incidentId`: `ObjectId | null`
  - `purpose`: `enum["complaint_attachment", "resolution_evidence"]`
  - `fileName`: `string`
  - `mimeType`: `enum["image/jpeg", "image/png", "image/webp", "application/pdf"]`
  - `fileSizeBytes`: `number` (max `5242880`)
  - `storageKey`: `string` (S3 object key)
  - `createdAt`: `datetime`
- **Indexes:** `{ complaintId: 1 }`, `{ incidentId: 1 }`.

### 3.12 `audit_logs`
- **Purpose:** Security and compliance trail for auth events, role changes, admin overrides, and incident closures.
- **Important Fields:**
  - `_id`: `ObjectId`
  - `actorUserId`: `ObjectId | null`
  - `actorRole`: `string`
  - `action`: `string` (e.g., `auth.login`, `incident.approve`, `incident.verify`)
  - `resourceType`: `string`
  - `resourceId`: `string`
  - `metadata`: `object`
  - `ipAddress`: `string | null`
  - `createdAt`: `datetime`
- **Indexes:** `{ resourceType: 1, resourceId: 1, createdAt: -1 }`, `{ actorUserId: 1, createdAt: -1 }`.
