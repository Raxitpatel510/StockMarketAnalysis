"""
=========================================================
Notification Service
=========================================================

Handles database operations for user alert notification logs.

Author : Antigravity
Project : Stock Market Analysis System
=========================================================
"""

from sqlalchemy.orm import Session
from app.models.notification import Notification

def create_notification(db: Session, user_id: int, message: str) -> Notification:
    """
    Log a new notification to the database.
    """
    try:
        notification = Notification(
            user_id=user_id,
            message=message,
            is_read=False
        )
        db.add(notification)
        db.commit()
        db.refresh(notification)
        return notification
    except Exception as e:
        db.rollback()
        print(f"[NOTIFICATION ERROR] Failed to create notification: {e}")
        return None

def get_notifications(db: Session, user_id: int):
    """
    Retrieve all unread notifications for a user.
    """
    return (
        db.query(Notification)
        .filter(
            Notification.user_id == user_id,
            Notification.is_read == False
        )
        .order_by(Notification.created_at.desc())
        .all()
    )

def mark_as_read(db: Session, notification_id: int) -> bool:
    """
    Mark a notification as read.
    """
    try:
        notification = db.query(Notification).filter(Notification.id == notification_id).first()
        if notification:
            notification.is_read = True
            db.commit()
            return True
        return False
    except Exception as e:
        db.rollback()
        print(f"[NOTIFICATION ERROR] Failed to mark read: {e}")
        return False

def mark_all_as_read(db: Session, user_id: int) -> bool:
    """
    Mark all unread notifications for a user as read.
    """
    try:
        notifications = (
            db.query(Notification)
            .filter(
                Notification.user_id == user_id,
                Notification.is_read == False
            )
            .all()
        )
        for notification in notifications:
            notification.is_read = True
        db.commit()
        return True
    except Exception as e:
        db.rollback()
        print(f"[NOTIFICATION ERROR] Failed to mark all read: {e}")
        return False
