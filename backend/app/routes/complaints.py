import uuid
from pathlib import Path
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Request, UploadFile, status
from app.ai_triage import run_complaint_triage
from app.config import settings
from app.database import get_db
from app.schemas import ComplaintCreateJson
from app.security import get_current_user, require_role, utc_now_iso

router = APIRouter(prefix="/api/complaints", tags=["complaints"])

ALLOWED_MIME_TYPES = {"image/jpeg", "image/png", "image/webp", "application/pdf"}
MAX_FILE_SIZE = 5 * 1024 * 1024


def _save_upload(file: UploadFile) -> dict:
    if file.content_type not in ALLOWED_MIME_TYPES:
        raise HTTPException(
            status_code=400,
            detail="Only JPEG, PNG, WebP images or PDF files are allowed.",
        )
    content = file.file.read()
    if len(content) > MAX_FILE_SIZE:
        raise HTTPException(status_code=400, detail="File size must be 5 MB or less.")

    ext = Path(file.filename or "upload.bin").suffix
    stored_name = f"att-{uuid.uuid4().hex[:10]}{ext}"
    dest = settings.upload_path / stored_name
    dest.write_bytes(content)

    return {
        "id": f"att-{uuid.uuid4().hex[:8]}",
        "fileName": file.filename or stored_name,
        "storedFileName": stored_name,
        "fileType": file.content_type,
        "fileSize": len(content),
    }


def _next_code(db, collection_name: str, prefix: str, start_num: int) -> str:
    count = db[collection_name].count_documents({})
    return f"{prefix}-{start_num + count}"


@router.post("", status_code=status.HTTP_201_CREATED)
async def create_complaint(
    request: Request,
    current_user: dict = Depends(require_role("student")),
):
    content_type = request.headers.get("content-type", "")
    attachments = []

    if "multipart/form-data" in content_type:
        form = await request.form()
        title = str(form.get("title", "")).strip()
        description = str(form.get("description", "")).strip()
        category = str(form.get("category", "")).strip()
        location = str(form.get("location", "")).strip()
        upload = form.get("attachment")
        if upload and hasattr(upload, "filename") and upload.filename:
            attachments.append(_save_upload(upload))
    else:
        body = await request.json()
        parsed = ComplaintCreateJson.model_validate(body)
        title = parsed.title.strip()
        description = parsed.description.strip()
        category = parsed.category.strip()
        location = parsed.location.strip()

    if len(title) < 5:
        raise HTTPException(status_code=400, detail="Title must be at least 5 characters.")
    if not location:
        raise HTTPException(status_code=400, detail="Location is required.")
    if len(description) < 15:
        raise HTTPException(status_code=400, detail="Description must be at least 15 characters.")

    db = get_db()
    now = utc_now_iso()
    complaint_id = _next_code(db, "complaints", "CMP", 1041)

    open_incidents = list(
        db.incidents.find(
            {"status": {"$in": ["pending_review", "in_progress", "reopened"]}},
            {"_id": 0},
        )
    )

    triage = run_complaint_triage(
        title=title,
        description=description,
        category=category,
        location=location,
        open_incidents=open_incidents,
    )

    # Link to existing open incident if duplicate detected; otherwise create a new shared incident
    matched_incident_id: Optional[str] = triage.get("duplicate_candidate_id")
    if matched_incident_id:
        inc = db.incidents.find_one({"id": matched_incident_id}, {"_id": 0})
        if inc:
            linked_entry = {
                "id": complaint_id,
                "title": title,
                "studentId": current_user["id"],
                "studentName": current_user["name"],
                "location": location,
                "createdAt": now,
            }
            existing_student_ids = set(
                db.complaints.distinct("studentId", {"incidentId": matched_incident_id})
            )
            existing_student_ids.add(current_user["id"])
            unique_affected_count = len(existing_student_ids)

            db.incidents.update_one(
                {"id": matched_incident_id},
                {
                    "$push": {
                        "linkedComplaints": linked_entry,
                        "timeline": {
                            "id": f"inc-evt-{uuid.uuid4().hex[:8]}",
                            "timestamp": now,
                            "actorName": "Triage Workflow",
                            "actorRole": "system",
                            "action": f"Linked duplicate complaint {complaint_id}",
                            "detail": f"Submitted by {current_user['name']} (confidence {int(triage['duplicate_confidence'] * 100)}%).",
                        },
                    },
                    "$set": {
                        "affectedUsersCount": unique_affected_count,
                        "updatedAt": now,
                    },
                },
            )
            incident_id = matched_incident_id
            complaint_status = "linked_to_incident"
        else:
            matched_incident_id = None

    if not matched_incident_id:
        incident_id = _next_code(db, "incidents", "INC", 204)
        ai_timeline_event = (
            {
                "id": f"inc-evt-{uuid.uuid4().hex[:8]}",
                "timestamp": triage["processedAt"],
                "actorName": "AI Triage",
                "actorRole": "system",
                "action": "AI triage recommendation generated",
                "detail": f"Recommended {triage['recommended_priority']} priority for {triage['recommended_department']}.",
            }
            if triage["ai_status"] == "success"
            else {
                "id": f"inc-evt-{uuid.uuid4().hex[:8]}",
                "timestamp": triage["processedAt"],
                "actorName": "AI Triage",
                "actorRole": "system",
                "action": "AI triage unavailable",
                "detail": triage.get("ai_error") or "AI processing failed; queued for manual admin review.",
            }
        )
        new_incident = {
            "id": incident_id,
            "title": title,
            "category": triage["extracted_category"],
            "location": triage["extracted_location"],
            "status": "pending_review",
            "priority": triage["recommended_priority"],
            "department": triage["recommended_department"],
            "affectedUsersCount": 1,
            "linkedComplaints": [
                {
                    "id": complaint_id,
                    "title": title,
                    "studentId": current_user["id"],
                    "studentName": current_user["name"],
                    "location": location,
                    "createdAt": now,
                }
            ],
            "aiRecommendation": {
                "summary": triage["summary"],
                "recommendedCategory": triage["extracted_category"],
                "recommendedPriority": triage["recommended_priority"],
                "priorityReason": triage["priority_reason"],
                "recommendedDepartment": triage["recommended_department"],
                "departmentReason": triage["department_reason"],
                "duplicateGroupCount": 1,
                "aiStatus": triage["ai_status"],
                "aiError": triage["ai_error"],
                "modelName": triage["model_name"],
                "generatedAt": triage["processedAt"],
            },
            "isAiApproved": False,
            "adminNotes": [],
            "resolutionNote": "",
            "evidenceFileNames": [],
            "timeline": [
                {
                    "id": f"inc-evt-{uuid.uuid4().hex[:8]}",
                    "timestamp": now,
                    "actorName": "Triage Workflow",
                    "actorRole": "system",
                    "action": "Incident created from complaint",
                    "detail": f"Initial report {complaint_id} logged and incident created.",
                },
                ai_timeline_event,
            ],
            "createdAt": now,
            "updatedAt": now,
        }
        db.incidents.insert_one(new_incident)
        complaint_status = "pending_review"

    ai_rec_for_complaint = {
        "summary": triage["summary"],
        "extractedLocation": triage["extracted_location"],
        "extractedCategory": triage["extracted_category"],
        "urgency": triage["urgency"],
        "impact": triage["impact"],
        "recommendedPriority": triage["recommended_priority"],
        "priorityReason": triage["priority_reason"],
        "recommendedDepartment": triage["recommended_department"],
        "departmentReason": triage["department_reason"],
        "duplicateCandidateIncidentId": matched_incident_id,
        "duplicateConfidence": triage["duplicate_confidence"],
        "aiStatus": triage["ai_status"],
        "aiError": triage["ai_error"],
        "modelName": triage["model_name"],
        "processedAt": triage["processedAt"],
    }

    complaint_doc = {
        "id": complaint_id,
        "title": title,
        "description": description,
        "category": category,
        "location": location,
        "status": complaint_status,
        "studentId": current_user["id"],
        "studentName": current_user["name"],
        "incidentId": incident_id,
        "attachments": attachments,
        "aiRecommendation": ai_rec_for_complaint,
        "timeline": [
            {
                "id": f"evt-{uuid.uuid4().hex[:8]}",
                "timestamp": now,
                "actorName": current_user["name"],
                "actorRole": "student",
                "action": "Complaint submitted",
                "detail": f"Logged under {category} at {location}.",
            },
            {
                "id": f"evt-{uuid.uuid4().hex[:8]}",
                "timestamp": triage["processedAt"],
                "actorName": "Triage Workflow",
                "actorRole": "system",
                "action": (
                    "AI recommendation generated"
                    if triage["ai_status"] == "success"
                    else "AI processing failed (fallback applied)"
                ),
                "detail": (
                    f"Linked to existing incident {incident_id}."
                    if matched_incident_id
                    else f"Created incident {incident_id} for admin review."
                ),
            },
        ],
        "createdAt": now,
        "updatedAt": now,
    }
    db.complaints.insert_one(complaint_doc)

    # Notify admins of the new complaint/incident
    admins = list(db.users.find({"role": "admin"}, {"_id": 0, "id": 1}))
    for admin in admins:
        db.notifications.insert_one(
            {
                "id": f"NTF-{uuid.uuid4().hex[:8]}",
                "userId": admin["id"],
                "title": f"New Complaint {complaint_id} -> {incident_id}",
                "message": f"{current_user['name']} reported: {title}",
                "isRead": False,
                "relatedType": "incident",
                "relatedId": incident_id,
                "createdAt": now,
            }
        )

    complaint_doc.pop("_id", None)
    return {"complaint": complaint_doc}


@router.get("/my")
def get_my_complaints(current_user: dict = Depends(require_role("student"))):
    db = get_db()
    items = list(
        db.complaints.find({"studentId": current_user["id"]}, {"_id": 0}).sort("createdAt", -1)
    )
    return items


@router.get("")
def get_all_complaints(current_user: dict = Depends(require_role("admin"))):
    db = get_db()
    items = list(db.complaints.find({}, {"_id": 0}).sort("createdAt", -1))
    return items


@router.get("/{complaint_id}")
def get_complaint_by_id(complaint_id: str, current_user: dict = Depends(get_current_user)):
    db = get_db()
    complaint = db.complaints.find_one({"id": complaint_id}, {"_id": 0})
    if not complaint:
        raise HTTPException(status_code=404, detail=f"Complaint {complaint_id} not found.")
    if current_user["role"] == "student" and complaint["studentId"] != current_user["id"]:
        raise HTTPException(status_code=403, detail="You can only view your own complaints.")
    return complaint
