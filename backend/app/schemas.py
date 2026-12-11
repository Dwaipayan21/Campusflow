from typing import Literal, Optional
from pydantic import BaseModel, Field


CAMPUS_CATEGORIES = [
    "Wi-Fi & Network",
    "Water Supply",
    "Electricity & Power",
    "Sanitation",
    "Classroom Equipment",
    "Hostel Maintenance",
    "Safety & Access",
    "Other",
]

DEPARTMENTS = [
    "IT Department",
    "Electrical Department",
    "Plumbing Department",
    "Housekeeping Department",
    "Maintenance Department",
    "Campus Security",
]

PRIORITIES = ["low", "medium", "high", "critical"]


class RegisterRequest(BaseModel):
    name: str = Field(..., min_length=2, max_length=100)
    email: str = Field(..., min_length=5, max_length=200)
    password: str = Field(..., min_length=6, max_length=128)
    role: Optional[str] = "student"


class LoginRequest(BaseModel):
    email: str = Field(..., min_length=3, max_length=200)
    password: str = Field(..., min_length=1, max_length=128)


class UserPublic(BaseModel):
    id: str
    name: str
    email: str
    role: Literal["student", "admin"]
    createdAt: str


class AuthResponse(BaseModel):
    accessToken: str
    tokenType: str = "Bearer"
    user: UserPublic


class ComplaintCreateJson(BaseModel):
    title: str = Field(..., min_length=5, max_length=200)
    description: str = Field(..., min_length=15, max_length=4000)
    category: str = Field(..., min_length=2, max_length=100)
    location: str = Field(..., min_length=2, max_length=200)


class IncidentStatusUpdate(BaseModel):
    status: Literal["pending_review", "in_progress", "resolved"]
    progressNote: Optional[str] = Field(default=None, max_length=2000)


class IncidentApproveRequest(BaseModel):
    category: Optional[str] = None
    priority: Literal["low", "medium", "high", "critical"]
    department: str
    overrideReason: Optional[str] = Field(default=None, max_length=1000)


class IncidentVerifyRequest(BaseModel):
    comment: Optional[str] = Field(default=None, max_length=1000)


class IncidentReopenRequest(BaseModel):
    reason: str = Field(..., min_length=3, max_length=1000)
