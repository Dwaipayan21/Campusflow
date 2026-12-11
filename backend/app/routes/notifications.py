from fastapi import APIRouter, Depends, HTTPException
from app.database import get_db
from app.security import get_current_user

router = APIRouter(prefix="/api/notifications", tags=["notifications"])


@router.get("")
def get_notifications(current_user: dict = Depends(get_current_user)):
    db = get_db()
    return list(
        db.notifications.find({"userId": current_user["id"]}, {"_id": 0}).sort("createdAt", -1)
    )


@router.patch("/{notification_id}/read")
def mark_notification_read(
    notification_id: str,
    current_user: dict = Depends(get_current_user),
):
    db = get_db()
    notif = db.notifications.find_one({"id": notification_id}, {"_id": 0})
    if not notif:
        raise HTTPException(status_code=404, detail="Notification not found.")
    if notif.get("userId") != current_user["id"]:
        raise HTTPException(status_code=403, detail="Access denied.")

    db.notifications.update_one({"id": notification_id}, {"$set": {"isRead": True}})
    notif["isRead"] = True
    return notif
