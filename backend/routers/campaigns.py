from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from database import get_db
import models
import schemas
import auth as auth_utils
from typing import List
import json

router = APIRouter(prefix="/api/campaigns", tags=["campaigns"])


def calculate_reach(conditions_json: str, logic: str, db: Session):
    try:
        conditions = json.loads(conditions_json)
    except:
        return []

    if not conditions:
        return []

    all_users = db.query(models.User).all()
    matched = []

    for user in all_users:
        active_tags = db.query(models.UserTag).filter(
            models.UserTag.user_id == user.id,
            models.UserTag.is_active == True
        ).all()
        user_tag_ids = {ut.tag_id for ut in active_tags}

        results = []
        for cond in conditions:
            tag_id = cond.get("tag_id")
            operator = cond.get("operator", "AND")
            has_tag = tag_id in user_tag_ids
            results.append((operator, has_tag))

        if logic == "AND":
            match = all(r[1] for r in results if r[0] != "NOT")
            not_match = not any(r[1] for r in results if r[0] == "NOT")
            if match and not_match:
                matched.append(user.id)
        elif logic == "OR":
            or_results = [r[1] for r in results if r[0] == "OR" or r[0] == "AND"]
            not_results = [r[1] for r in results if r[0] == "NOT"]
            if any(or_results) and not any(not_results):
                matched.append(user.id)
        else:
            match = all(r[1] for r in results if r[0] != "NOT")
            if match:
                matched.append(user.id)

    return matched


@router.post("", response_model=schemas.CampaignOut)
def create_campaign(camp: schemas.CampaignCreate, db: Session = Depends(get_db), current_user: models.User = Depends(auth_utils.get_current_user)):
    conditions_json = json.dumps([c.model_dump() for c in camp.tag_conditions])
    matched = calculate_reach(conditions_json, camp.targeting_logic, db)
    obj = models.Campaign(
        name=camp.name,
        description=camp.description,
        targeting_logic=camp.targeting_logic,
        tag_conditions=conditions_json,
        start_date=camp.start_date,
        end_date=camp.end_date,
        reach_count=len(matched)
    )
    db.add(obj)
    db.commit()
    db.refresh(obj)
    return obj


@router.get("", response_model=List[schemas.CampaignOut])
def list_campaigns(db: Session = Depends(get_db), current_user: models.User = Depends(auth_utils.get_current_user)):
    return db.query(models.Campaign).all()


@router.get("/{campaign_id}", response_model=schemas.CampaignOut)
def get_campaign(campaign_id: int, db: Session = Depends(get_db), current_user: models.User = Depends(auth_utils.get_current_user)):
    obj = db.query(models.Campaign).filter(models.Campaign.id == campaign_id).first()
    if not obj:
        raise HTTPException(status_code=404, detail="Campaign not found")
    return obj


@router.put("/{campaign_id}", response_model=schemas.CampaignOut)
def update_campaign(campaign_id: int, camp: schemas.CampaignUpdate, db: Session = Depends(get_db), current_user: models.User = Depends(auth_utils.get_current_user)):
    obj = db.query(models.Campaign).filter(models.Campaign.id == campaign_id).first()
    if not obj:
        raise HTTPException(status_code=404, detail="Campaign not found")
    data = camp.model_dump(exclude_none=True)
    if "tag_conditions" in data:
        data["tag_conditions"] = json.dumps([c if isinstance(c, dict) else c.model_dump() for c in data["tag_conditions"]])
    for field, value in data.items():
        setattr(obj, field, value)
    if camp.tag_conditions or camp.targeting_logic:
        matched = calculate_reach(obj.tag_conditions, obj.targeting_logic, db)
        obj.reach_count = len(matched)
    db.commit()
    db.refresh(obj)
    return obj


@router.delete("/{campaign_id}")
def delete_campaign(campaign_id: int, db: Session = Depends(get_db), current_user: models.User = Depends(auth_utils.get_current_user)):
    obj = db.query(models.Campaign).filter(models.Campaign.id == campaign_id).first()
    if not obj:
        raise HTTPException(status_code=404, detail="Campaign not found")
    db.delete(obj)
    db.commit()
    return {"message": "Deleted"}


@router.post("/{campaign_id}/activate")
def activate_campaign(campaign_id: int, db: Session = Depends(get_db), current_user: models.User = Depends(auth_utils.get_current_user)):
    obj = db.query(models.Campaign).filter(models.Campaign.id == campaign_id).first()
    if not obj:
        raise HTTPException(status_code=404, detail="Campaign not found")
    obj.status = "active"
    matched = calculate_reach(obj.tag_conditions, obj.targeting_logic, db)
    obj.reach_count = len(matched)
    db.commit()
    return {"message": "Campaign activated", "reach_count": len(matched)}


@router.post("/{campaign_id}/convert")
def record_conversion(campaign_id: int, db: Session = Depends(get_db), current_user: models.User = Depends(auth_utils.get_current_user)):
    obj = db.query(models.Campaign).filter(models.Campaign.id == campaign_id).first()
    if not obj:
        raise HTTPException(status_code=404, detail="Campaign not found")
    obj.conversion_count += 1
    if obj.reach_count > 0:
        obj.conversion_rate = obj.conversion_count / obj.reach_count
    db.commit()
    return {"message": "Conversion recorded", "conversion_count": obj.conversion_count}
