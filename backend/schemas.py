from pydantic import BaseModel, EmailStr
from typing import Optional, List, Any
from datetime import datetime


class UserCreate(BaseModel):
    email: str
    username: str
    password: str


class UserLogin(BaseModel):
    username: str
    password: str


class UserOut(BaseModel):
    id: int
    email: str
    username: str
    is_active: bool
    is_admin: bool
    created_at: datetime

    model_config = {"from_attributes": True}


class Token(BaseModel):
    access_token: str
    token_type: str


class TagCategoryCreate(BaseModel):
    name: str
    description: Optional[str] = None


class TagCategoryOut(BaseModel):
    id: int
    name: str
    description: Optional[str]
    created_at: datetime

    model_config = {"from_attributes": True}


class TagCreate(BaseModel):
    name: str
    description: Optional[str] = None
    category_id: int
    color: Optional[str] = "#6366f1"


class TagUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    color: Optional[str] = None


class TagOut(BaseModel):
    id: int
    name: str
    description: Optional[str]
    category_id: int
    color: str
    created_at: datetime

    model_config = {"from_attributes": True}


class AutoTagRuleCreate(BaseModel):
    tag_id: int
    rule_type: str
    condition: str
    is_active: bool = True


class AutoTagRuleOut(BaseModel):
    id: int
    tag_id: int
    rule_type: str
    condition: str
    is_active: bool
    created_at: datetime

    model_config = {"from_attributes": True}


class UserTagCreate(BaseModel):
    user_id: int
    tag_id: int
    note: Optional[str] = None


class UserTagOut(BaseModel):
    id: int
    user_id: int
    tag_id: int
    assigned_at: datetime
    assigned_by: str
    is_active: bool

    model_config = {"from_attributes": True}


class UserTagHistoryOut(BaseModel):
    id: int
    user_id: int
    tag_id: int
    action: str
    performed_by: str
    timestamp: datetime
    note: Optional[str]

    model_config = {"from_attributes": True}


class TagCondition(BaseModel):
    tag_id: int
    operator: str


class CampaignCreate(BaseModel):
    name: str
    description: Optional[str] = None
    targeting_logic: str
    tag_conditions: List[TagCondition]
    start_date: Optional[datetime] = None
    end_date: Optional[datetime] = None


class CampaignUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    status: Optional[str] = None
    targeting_logic: Optional[str] = None
    tag_conditions: Optional[List[TagCondition]] = None


class CampaignOut(BaseModel):
    id: int
    name: str
    description: Optional[str]
    status: str
    targeting_logic: str
    tag_conditions: str
    start_date: Optional[datetime]
    end_date: Optional[datetime]
    created_at: datetime
    reach_count: int
    conversion_count: int
    conversion_rate: float

    model_config = {"from_attributes": True}


class UserBehaviorCreate(BaseModel):
    user_id: int
    behavior_type: str
    value: float = 0.0
