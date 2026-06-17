from sqlalchemy import Column, Integer, String, Boolean, DateTime, ForeignKey, Text, Float, Enum
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
import enum
from database import Base


class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True)
    username = Column(String, unique=True, index=True)
    hashed_password = Column(String)
    is_active = Column(Boolean, default=True)
    is_admin = Column(Boolean, default=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    user_tags = relationship("UserTag", back_populates="user")


class TagCategory(Base):
    __tablename__ = "tag_categories"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, unique=True, index=True)
    description = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    tags = relationship("Tag", back_populates="category")


class Tag(Base):
    __tablename__ = "tags"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True)
    description = Column(Text, nullable=True)
    category_id = Column(Integer, ForeignKey("tag_categories.id"))
    color = Column(String, default="#6366f1")
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    category = relationship("TagCategory", back_populates="tags")
    user_tags = relationship("UserTag", back_populates="tag")
    auto_rules = relationship("AutoTagRule", back_populates="tag")


class AutoTagRule(Base):
    __tablename__ = "auto_tag_rules"
    id = Column(Integer, primary_key=True, index=True)
    tag_id = Column(Integer, ForeignKey("tags.id"))
    rule_type = Column(String)
    condition = Column(Text)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    tag = relationship("Tag", back_populates="auto_rules")


class UserTag(Base):
    __tablename__ = "user_tags"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    tag_id = Column(Integer, ForeignKey("tags.id"))
    assigned_at = Column(DateTime(timezone=True), server_default=func.now())
    assigned_by = Column(String, default="manual")
    is_active = Column(Boolean, default=True)
    user = relationship("User", back_populates="user_tags")
    tag = relationship("Tag", back_populates="user_tags")


class UserTagHistory(Base):
    __tablename__ = "user_tag_history"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    tag_id = Column(Integer, ForeignKey("tags.id"))
    action = Column(String)
    performed_by = Column(String)
    timestamp = Column(DateTime(timezone=True), server_default=func.now())
    note = Column(Text, nullable=True)


class Campaign(Base):
    __tablename__ = "campaigns"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True)
    description = Column(Text, nullable=True)
    status = Column(String, default="draft")
    targeting_logic = Column(Text)
    tag_conditions = Column(Text)
    start_date = Column(DateTime(timezone=True), nullable=True)
    end_date = Column(DateTime(timezone=True), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    reach_count = Column(Integer, default=0)
    conversion_count = Column(Integer, default=0)
    conversion_rate = Column(Float, default=0.0)


class UserBehavior(Base):
    __tablename__ = "user_behaviors"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    behavior_type = Column(String)
    value = Column(Float, default=0.0)
    timestamp = Column(DateTime(timezone=True), server_default=func.now())
