from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from database import get_db
import models
import auth as auth_utils
from typing import List, Dict, Any

router = APIRouter(prefix="/api/analytics", tags=["analytics"])


@router.get("/overview")
def get_overview(db: Session = Depends(get_db), current_user: models.User = Depends(auth_utils.get_current_user)):
    total_users = db.query(func.count(models.User.id)).scalar()
    total_tags = db.query(func.count(models.Tag.id)).scalar()
    total_campaigns = db.query(func.count(models.Campaign.id)).scalar()
    active_campaigns = db.query(func.count(models.Campaign.id)).filter(models.Campaign.status == "active").scalar()
    tagged_users = db.query(func.count(func.distinct(models.UserTag.user_id))).filter(models.UserTag.is_active == True).scalar()

    coverage_rate = (tagged_users / total_users * 100) if total_users > 0 else 0

    return {
        "total_users": total_users,
        "total_tags": total_tags,
        "total_campaigns": total_campaigns,
        "active_campaigns": active_campaigns,
        "tagged_users": tagged_users,
        "tag_coverage_rate": round(coverage_rate, 2)
    }


@router.get("/tag-coverage")
def get_tag_coverage(db: Session = Depends(get_db), current_user: models.User = Depends(auth_utils.get_current_user)):
    total_users = db.query(func.count(models.User.id)).scalar()
    tags = db.query(models.Tag).all()
    result = []
    for tag in tags:
        count = db.query(func.count(models.UserTag.id)).filter(
            models.UserTag.tag_id == tag.id,
            models.UserTag.is_active == True
        ).scalar()
        coverage = (count / total_users * 100) if total_users > 0 else 0
        result.append({
            "tag_id": tag.id,
            "tag_name": tag.name,
            "user_count": count,
            "coverage_rate": round(coverage, 2)
        })
    return sorted(result, key=lambda x: x["coverage_rate"], reverse=True)


@router.get("/campaign-reach")
def get_campaign_reach(db: Session = Depends(get_db), current_user: models.User = Depends(auth_utils.get_current_user)):
    campaigns = db.query(models.Campaign).all()
    return [{
        "campaign_id": c.id,
        "campaign_name": c.name,
        "status": c.status,
        "reach_count": c.reach_count,
        "conversion_count": c.conversion_count,
        "conversion_rate": round(c.conversion_rate * 100, 2)
    } for c in campaigns]


@router.get("/tag-correlation")
def get_tag_correlation(db: Session = Depends(get_db), current_user: models.User = Depends(auth_utils.get_current_user)):
    campaigns = db.query(models.Campaign).filter(models.Campaign.reach_count > 0).all()
    import json
    tag_stats = {}
    for campaign in campaigns:
        try:
            conditions = json.loads(campaign.tag_conditions)
            for cond in conditions:
                tag_id = cond.get("tag_id")
                if tag_id not in tag_stats:
                    tag = db.query(models.Tag).filter(models.Tag.id == tag_id).first()
                    tag_stats[tag_id] = {
                        "tag_id": tag_id,
                        "tag_name": tag.name if tag else f"Tag {tag_id}",
                        "total_reach": 0,
                        "total_conversions": 0,
                        "campaign_count": 0
                    }
                tag_stats[tag_id]["total_reach"] += campaign.reach_count
                tag_stats[tag_id]["total_conversions"] += campaign.conversion_count
                tag_stats[tag_id]["campaign_count"] += 1
        except:
            pass

    result = []
    for tag_id, stats in tag_stats.items():
        corr = (stats["total_conversions"] / stats["total_reach"] * 100) if stats["total_reach"] > 0 else 0
        stats["conversion_correlation"] = round(corr, 2)
        result.append(stats)

    return sorted(result, key=lambda x: x["conversion_correlation"], reverse=True)


@router.get("/user-tag-distribution")
def get_user_tag_distribution(db: Session = Depends(get_db), current_user: models.User = Depends(auth_utils.get_current_user)):
    users = db.query(models.User).all()
    distribution = {}
    for user in users:
        count = db.query(func.count(models.UserTag.id)).filter(
            models.UserTag.user_id == user.id,
            models.UserTag.is_active == True
        ).scalar()
        bucket = str(count)
        distribution[bucket] = distribution.get(bucket, 0) + 1

    return [{"tag_count": int(k), "user_count": v} for k, v in sorted(distribution.items(), key=lambda x: int(x[0]))]
