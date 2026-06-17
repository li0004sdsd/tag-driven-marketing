from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
import models
import schemas
import auth as auth_utils
from typing import List

router = APIRouter(prefix="/api/user-tags", tags=["user-tags"])


@router.post("", response_model=schemas.UserTagOut)
def assign_tag(data: schemas.UserTagCreate, db: Session = Depends(get_db), current_user: models.User = Depends(auth_utils.get_current_user)):
    existing = db.query(models.UserTag).filter(
        models.UserTag.user_id == data.user_id,
        models.UserTag.tag_id == data.tag_id,
        models.UserTag.is_active == True
    ).first()
    if existing:
        raise HTTPException(status_code=400, detail="Tag already assigned")
    obj = models.UserTag(user_id=data.user_id, tag_id=data.tag_id, assigned_by=current_user.username)
    db.add(obj)
    history = models.UserTagHistory(
        user_id=data.user_id, tag_id=data.tag_id,
        action="assigned", performed_by=current_user.username, note=data.note
    )
    db.add(history)
    db.commit()
    db.refresh(obj)
    return obj


@router.delete("/{user_id}/{tag_id}")
def remove_tag(user_id: int, tag_id: int, db: Session = Depends(get_db), current_user: models.User = Depends(auth_utils.get_current_user)):
    obj = db.query(models.UserTag).filter(
        models.UserTag.user_id == user_id,
        models.UserTag.tag_id == tag_id,
        models.UserTag.is_active == True
    ).first()
    if not obj:
        raise HTTPException(status_code=404, detail="User tag not found")
    obj.is_active = False
    history = models.UserTagHistory(
        user_id=user_id, tag_id=tag_id,
        action="removed", performed_by=current_user.username
    )
    db.add(history)
    db.commit()
    return {"message": "Tag removed"}


@router.get("/user/{user_id}", response_model=List[schemas.UserTagOut])
def get_user_tags(user_id: int, db: Session = Depends(get_db), current_user: models.User = Depends(auth_utils.get_current_user)):
    return db.query(models.UserTag).filter(
        models.UserTag.user_id == user_id,
        models.UserTag.is_active == True
    ).all()


@router.get("/history/{user_id}", response_model=List[schemas.UserTagHistoryOut])
def get_tag_history(user_id: int, db: Session = Depends(get_db), current_user: models.User = Depends(auth_utils.get_current_user)):
    return db.query(models.UserTagHistory).filter(
        models.UserTagHistory.user_id == user_id
    ).order_by(models.UserTagHistory.timestamp.desc()).all()


@router.get("/tag/{tag_id}/users", response_model=List[schemas.UserTagOut])
def get_tag_users(tag_id: int, db: Session = Depends(get_db), current_user: models.User = Depends(auth_utils.get_current_user)):
    return db.query(models.UserTag).filter(
        models.UserTag.tag_id == tag_id,
        models.UserTag.is_active == True
    ).all()
