from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
import models
import schemas
import auth as auth_utils
from typing import List

router = APIRouter(prefix="/api/tags", tags=["tags"])


@router.post("/categories", response_model=schemas.TagCategoryOut)
def create_category(cat: schemas.TagCategoryCreate, db: Session = Depends(get_db), current_user: models.User = Depends(auth_utils.get_current_user)):
    existing = db.query(models.TagCategory).filter(models.TagCategory.name == cat.name).first()
    if existing:
        raise HTTPException(status_code=400, detail="Category already exists")
    obj = models.TagCategory(**cat.model_dump())
    db.add(obj)
    db.commit()
    db.refresh(obj)
    return obj


@router.get("/categories", response_model=List[schemas.TagCategoryOut])
def list_categories(db: Session = Depends(get_db), current_user: models.User = Depends(auth_utils.get_current_user)):
    return db.query(models.TagCategory).all()


@router.delete("/categories/{category_id}")
def delete_category(category_id: int, db: Session = Depends(get_db), current_user: models.User = Depends(auth_utils.get_current_user)):
    obj = db.query(models.TagCategory).filter(models.TagCategory.id == category_id).first()
    if not obj:
        raise HTTPException(status_code=404, detail="Category not found")
    db.delete(obj)
    db.commit()
    return {"message": "Deleted"}


@router.post("", response_model=schemas.TagOut)
def create_tag(tag: schemas.TagCreate, db: Session = Depends(get_db), current_user: models.User = Depends(auth_utils.get_current_user)):
    obj = models.Tag(**tag.model_dump())
    db.add(obj)
    db.commit()
    db.refresh(obj)
    return obj


@router.get("", response_model=List[schemas.TagOut])
def list_tags(category_id: int = None, db: Session = Depends(get_db), current_user: models.User = Depends(auth_utils.get_current_user)):
    q = db.query(models.Tag)
    if category_id:
        q = q.filter(models.Tag.category_id == category_id)
    return q.all()


@router.put("/{tag_id}", response_model=schemas.TagOut)
def update_tag(tag_id: int, tag: schemas.TagUpdate, db: Session = Depends(get_db), current_user: models.User = Depends(auth_utils.get_current_user)):
    obj = db.query(models.Tag).filter(models.Tag.id == tag_id).first()
    if not obj:
        raise HTTPException(status_code=404, detail="Tag not found")
    for field, value in tag.model_dump(exclude_none=True).items():
        setattr(obj, field, value)
    db.commit()
    db.refresh(obj)
    return obj


@router.delete("/{tag_id}")
def delete_tag(tag_id: int, db: Session = Depends(get_db), current_user: models.User = Depends(auth_utils.get_current_user)):
    obj = db.query(models.Tag).filter(models.Tag.id == tag_id).first()
    if not obj:
        raise HTTPException(status_code=404, detail="Tag not found")
    db.delete(obj)
    db.commit()
    return {"message": "Deleted"}


@router.post("/rules", response_model=schemas.AutoTagRuleOut)
def create_rule(rule: schemas.AutoTagRuleCreate, db: Session = Depends(get_db), current_user: models.User = Depends(auth_utils.get_current_user)):
    obj = models.AutoTagRule(**rule.model_dump())
    db.add(obj)
    db.commit()
    db.refresh(obj)
    return obj


@router.get("/rules", response_model=List[schemas.AutoTagRuleOut])
def list_rules(db: Session = Depends(get_db), current_user: models.User = Depends(auth_utils.get_current_user)):
    return db.query(models.AutoTagRule).all()


@router.delete("/rules/{rule_id}")
def delete_rule(rule_id: int, db: Session = Depends(get_db), current_user: models.User = Depends(auth_utils.get_current_user)):
    obj = db.query(models.AutoTagRule).filter(models.AutoTagRule.id == rule_id).first()
    if not obj:
        raise HTTPException(status_code=404, detail="Rule not found")
    db.delete(obj)
    db.commit()
    return {"message": "Deleted"}
