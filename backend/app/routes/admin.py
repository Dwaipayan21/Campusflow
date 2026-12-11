import uuid
from fastapi import APIRouter, Depends, HTTPException
from app.database import get_db
from app.routes.incidents import _sync_linked_complaints
from app.schemas import IncidentApproveRequest
from app.security import require_role, utc_now_iso

router = APIRouter(prefix="/api/admin", tags=["admin"])


@router.get("/dashboard")
def get_dashboard(current_user: dict = Depends(require_role("admin"))):
    db = get_db()
    total_complaints = db.complaints.count_documents({})
    incidents = list(db.incidents.find({}, {"_id": 0, "status": 1, "priority": 1, "isAiApproved": 1}))

    return {
        "totalComplaintsCount": total_complaints,
        "activeIncidentsCount": sum(
            1 for i in incidents if i.get("status") not in ("verified", "resolved")
        ),
        "pendingIncidentsCount": sum(
            1 for i in incidents if i.get("status") in ("pending_review", "reopened")
        ),
        "resolvedIncidentsCount": sum(
            1 for i in incidents if i.get("status") in ("verified", "resolved")
        ),
        "highPriorityIncidentsCount": sum(
            1 for i in incidents if i.get("priority") in ("high", "critical")
        ),
        "pendingAiReviewsCount": sum(1 for i in incidents if not i.get("isAiApproved")),
    }


@router.get("/escalations")
def get_escalations(current_user: dict = Depends(require_role("admin"))):
    db = get_db()
    return list(
        db.incidents.find(
            {
                "$or": [
                    {"priority": {"$in": ["critical", "high"]}},
                    {"status": "reopened"},
                ]
            },
            {"_id": 0},
        ).sort("updatedAt", -1)
    )


@router.post("/incidents/{incident_id}/approve")
def approve_incident(
    incident_id: str,
    payload: IncidentApproveRequest,
    current_user: dict = Depends(require_role("admin")),
):
    db = get_db()
    inc = db.incidents.find_one({"id": incident_id}, {"_id": 0})
    if not inc:
        raise HTTPException(status_code=404, detail=f"Incident {incident_id} not found.")

    ai_rec = inc.get("aiRecommendation", {})
    rec_category = ai_rec.get("recommendedCategory", inc.get("category"))
    rec_priority = ai_rec.get("recommendedPriority", inc.get("priority"))
    rec_dept = ai_rec.get("recommendedDepartment", inc.get("department"))

    new_category = payload.category or inc.get("category")
    was_overridden = (
        (payload.category is not None and payload.category != rec_category)
        or payload.priority != rec_priority
        or payload.department != rec_dept
    )

    new_status = "in_progress" if inc.get("status") == "pending_review" else inc.get("status")
    now = utc_now_iso()
    action = "AI recommendation overridden" if was_overridden else "AI recommendation approved"
    detail = f"Category: {new_category}, Priority: {payload.priority}, Department: {payload.department}"

    db.incidents.update_one(
        {"id": incident_id},
        {
            "$set": {
                "category": new_category,
                "priority": payload.priority,
                "department": payload.department,
                "isAiApproved": True,
                "status": new_status,
                "updatedAt": now,
            },
            "$push": {
                "timeline": {
                    "id": f"inc-evt-{uuid.uuid4().hex[:8]}",
                    "timestamp": now,
                    "actorName": current_user["name"],
                    "actorRole": "admin",
                    "action": action,
                    "detail": detail,
                }
            },
        },
    )

    decision_count = db.ai_decisions.count_documents({})
    db.ai_decisions.insert_one(
        {
            "id": f"DEC-{901 + decision_count}",
            "incidentId": incident_id,
            "incidentTitle": inc.get("title"),
            "recommendedPriority": rec_priority,
            "approvedPriority": payload.priority,
            "recommendedDepartment": rec_dept,
            "approvedDepartment": payload.department,
            "wasOverridden": was_overridden,
            "overrideReason": payload.overrideReason,
            "reviewedBy": current_user["name"],
            "reviewedAt": now,
        }
    )

    _sync_linked_complaints(
        db, incident_id, new_status, now, current_user["name"], "admin", action, detail
    )
    return db.incidents.find_one({"id": incident_id}, {"_id": 0})


@router.get("/ai-decisions")
def get_ai_decisions(current_user: dict = Depends(require_role("admin"))):
    db = get_db()
    return list(db.ai_decisions.find({}, {"_id": 0}).sort("reviewedAt", -1))
