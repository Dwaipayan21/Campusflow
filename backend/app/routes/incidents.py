import uuid
from pathlib import Path
from typing import Optional
from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile
from app.config import settings
from app.database import get_db
from app.schemas import IncidentReopenRequest, IncidentStatusUpdate, IncidentVerifyRequest
from app.security import get_current_user, require_role, utc_now_iso

router = APIRouter(prefix="/api/incidents", tags=["incidents"])

ALLOWED_MIME_TYPES = {"image/jpeg", "image/png", "image/webp", "application/pdf"}
MAX_FILE_SIZE = 5 * 1024 * 1024


def _sync_linked_complaints(db, incident_id: str, new_status: str, now: str, actor_name: str, actor_role: str, action: str, detail: Optional[str] = None) -> None:
    """Propagate incident status updates & notifications to all linked complaints."""
    event = {
        "id": f"evt-{uuid.uuid4().hex[:8]}",
        "timestamp": now,
        "actorName": actor_name,
        "actorRole": actor_role,
        "action": action,
        "detail": detail,
    }
    linked = list(db.complaints.find({"incidentId": incident_id}, {"_id": 0, "id": 1, "studentId": 1, "title": 1}))
    db.complaints.update_many(
        {"incidentId": incident_id},
        {
            "$set": {"status": new_status, "updatedAt": now},
            "$push": {"timeline": event},
        },
    )
    for comp in linked:
        db.notifications.insert_one(
            {
                "id": f"NTF-{uuid.uuid4().hex[:8]}",
                "userId": comp["studentId"],
                "title": f"Incident {incident_id}: {new_status.replace('_', ' ').title()}",
                "message": f"Update on your complaint {comp['id']}: {action}",
                "isRead": False,
                "relatedType": "complaint",
                "relatedId": comp["id"],
                "createdAt": now,
            }
        )


def _check_student_incident_access(db, incident_id: str, user: dict) -> None:
    if user["role"] == "admin":
        return
    linked = db.complaints.find_one({"incidentId": incident_id, "studentId": user["id"]})
    if not linked:
        raise HTTPException(status_code=403, detail="Access denied to this incident.")


def _with_unique_affected_count(db, inc: dict) -> dict:
    """Compute unique affected student count from linked complaints in MongoDB."""
    unique_students = [
        sid for sid in db.complaints.distinct("studentId", {"incidentId": inc["id"]}) if sid
    ]
    if unique_students:
        inc["affectedUsersCount"] = len(unique_students)
    return inc


@router.get("")
def list_incidents(current_user: dict = Depends(require_role("admin"))):
    db = get_db()
    items = list(db.incidents.find({}, {"_id": 0}).sort("updatedAt", -1))
    return [_with_unique_affected_count(db, inc) for inc in items]


@router.get("/{incident_id}")
def get_incident(incident_id: str, current_user: dict = Depends(get_current_user)):
    db = get_db()
    inc = db.incidents.find_one({"id": incident_id}, {"_id": 0})
    if not inc:
        raise HTTPException(status_code=404, detail=f"Incident {incident_id} not found.")
    _check_student_incident_access(db, incident_id, current_user)
    return _with_unique_affected_count(db, inc)


@router.get("/{incident_id}/timeline")
def get_incident_timeline(incident_id: str, current_user: dict = Depends(get_current_user)):
    db = get_db()
    inc = db.incidents.find_one({"id": incident_id}, {"_id": 0, "timeline": 1})
    if not inc:
        raise HTTPException(status_code=404, detail=f"Incident {incident_id} not found.")
    _check_student_incident_access(db, incident_id, current_user)
    return {"incidentId": incident_id, "events": inc.get("timeline", [])}


@router.patch("/{incident_id}/status")
def update_incident_status(
    incident_id: str,
    payload: IncidentStatusUpdate,
    current_user: dict = Depends(require_role("admin")),
):
    db = get_db()
    inc = db.incidents.find_one({"id": incident_id})
    if not inc:
        raise HTTPException(status_code=404, detail=f"Incident {incident_id} not found.")

    now = utc_now_iso()
    action = f"Status updated to {payload.status}"
    update_ops: dict = {
        "$set": {"status": payload.status, "updatedAt": now},
        "$push": {
            "timeline": {
                "id": f"inc-evt-{uuid.uuid4().hex[:8]}",
                "timestamp": now,
                "actorName": current_user["name"],
                "actorRole": "admin",
                "action": action,
                "detail": payload.progressNote,
            }
        },
    }
    if payload.progressNote:
        update_ops["$push"]["adminNotes"] = {
            "$each": [
                {
                    "id": f"note-{uuid.uuid4().hex[:8]}",
                    "timestamp": now,
                    "author": current_user["name"],
                    "note": payload.progressNote,
                }
            ],
            "$position": 0,
        }

    db.incidents.update_one({"id": incident_id}, update_ops)
    _sync_linked_complaints(
        db, incident_id, payload.status, now, current_user["name"], "admin", action, payload.progressNote
    )
    return db.incidents.find_one({"id": incident_id}, {"_id": 0})


@router.post("/{incident_id}/resolve")
async def resolve_incident(
    incident_id: str,
    resolutionNote: str = Form(...),
    evidence: Optional[UploadFile] = File(default=None),
    current_user: dict = Depends(require_role("admin")),
):
    db = get_db()
    inc = db.incidents.find_one({"id": incident_id})
    if not inc:
        raise HTTPException(status_code=404, detail=f"Incident {incident_id} not found.")

    evidence_names = list(inc.get("evidenceFileNames", []))
    if evidence and evidence.filename:
        if evidence.content_type not in ALLOWED_MIME_TYPES:
            raise HTTPException(status_code=400, detail="Invalid evidence file type.")
        content = await evidence.read()
        if len(content) > MAX_FILE_SIZE:
            raise HTTPException(status_code=400, detail="Evidence file must be 5 MB or less.")
        ext = Path(evidence.filename).suffix
        stored = f"ev-{uuid.uuid4().hex[:10]}{ext}"
        (settings.upload_path / stored).write_bytes(content)
        evidence_names.append(evidence.filename)

    now = utc_now_iso()
    db.incidents.update_one(
        {"id": incident_id},
        {
            "$set": {
                "status": "resolved",
                "resolutionNote": resolutionNote.strip(),
                "evidenceFileNames": evidence_names,
                "updatedAt": now,
            },
            "$push": {
                "timeline": {
                    "id": f"inc-evt-{uuid.uuid4().hex[:8]}",
                    "timestamp": now,
                    "actorName": current_user["name"],
                    "actorRole": "admin",
                    "action": "Incident marked resolved",
                    "detail": resolutionNote.strip(),
                }
            },
        },
    )
    _sync_linked_complaints(
        db, incident_id, "resolved", now, current_user["name"], "admin", "Incident marked resolved", resolutionNote.strip()
    )
    return db.incidents.find_one({"id": incident_id}, {"_id": 0})


@router.post("/{incident_id}/verify")
def verify_incident(
    incident_id: str,
    payload: IncidentVerifyRequest = IncidentVerifyRequest(),
    current_user: dict = Depends(get_current_user),
):
    db = get_db()
    inc = db.incidents.find_one({"id": incident_id})
    if not inc:
        raise HTTPException(status_code=404, detail=f"Incident {incident_id} not found.")
    _check_student_incident_access(db, incident_id, current_user)

    now = utc_now_iso()
    db.incidents.update_one(
        {"id": incident_id},
        {
            "$set": {"status": "verified", "updatedAt": now},
            "$push": {
                "timeline": {
                    "id": f"inc-evt-{uuid.uuid4().hex[:8]}",
                    "timestamp": now,
                    "actorName": current_user["name"],
                    "actorRole": current_user["role"],
                    "action": "Resolution verified",
                    "detail": payload.comment,
                }
            },
        },
    )
    _sync_linked_complaints(
        db, incident_id, "verified", now, current_user["name"], current_user["role"], "Resolution verified", payload.comment
    )
    return db.incidents.find_one({"id": incident_id}, {"_id": 0})


@router.post("/{incident_id}/reopen")
def reopen_incident(
    incident_id: str,
    payload: IncidentReopenRequest,
    current_user: dict = Depends(get_current_user),
):
    db = get_db()
    inc = db.incidents.find_one({"id": incident_id})
    if not inc:
        raise HTTPException(status_code=404, detail=f"Incident {incident_id} not found.")
    _check_student_incident_access(db, incident_id, current_user)

    now = utc_now_iso()
    db.incidents.update_one(
        {"id": incident_id},
        {
            "$set": {"status": "reopened", "updatedAt": now},
            "$push": {
                "timeline": {
                    "id": f"inc-evt-{uuid.uuid4().hex[:8]}",
                    "timestamp": now,
                    "actorName": current_user["name"],
                    "actorRole": current_user["role"],
                    "action": "Incident reopened",
                    "detail": payload.reason,
                }
            },
        },
    )
    _sync_linked_complaints(
        db, incident_id, "reopened", now, current_user["name"], current_user["role"], "Incident reopened", payload.reason
    )
    return db.incidents.find_one({"id": incident_id}, {"_id": 0})
