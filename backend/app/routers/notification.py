"""
=========================================================
Notification Router
=========================================================

Exposes endpoints for user alert notifications synced across logins.

Author : Antigravity
Project : Stock Market Analysis System
=========================================================
"""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database.database import get_db
from app.dependencies import get_current_active_user
from app.models.user import User
from app.services.notification_service import (
    get_notifications,
    mark_as_read,
    mark_all_as_read
)

router = APIRouter(
    prefix="/notifications",
    tags=["Notifications"]
)

@router.get(
    "/",
    status_code=status.HTTP_200_OK,
    summary="Get user notifications"
)
def fetch_notifications(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """
    Retrieve all unread notification logs for the authenticated user.
    """
    return get_notifications(db=db, user_id=current_user.id)

@router.post(
    "/read/{notification_id}",
    status_code=status.HTTP_200_OK,
    summary="Mark notification as read"
)
def read_notification(
    notification_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """
    Mark a specific notification ID as read.
    """
    success = mark_as_read(db=db, notification_id=notification_id)
    if not success:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Notification not found or update failed."
        )
    return {"status": "success", "message": "Notification marked as read."}

@router.post(
    "/read-all",
    status_code=status.HTTP_200_OK,
    summary="Mark all user notifications as read"
)
def read_all_notifications(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user)
):
    """
    Mark all unread notifications of the user as read.
    """
    success = mark_all_as_read(db=db, user_id=current_user.id)
    if not success:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to update notification logs."
        )
    return {"status": "success", "message": "All notifications marked as read."}
