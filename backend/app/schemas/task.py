from datetime import date, datetime
from enum import Enum
from typing import Optional
from pydantic import BaseModel, field_validator


class PriorityEnum(str, Enum):
    low = "low"
    medium = "medium"
    high = "high"


class StatusEnum(str, Enum):
    pending = "pending"
    in_progress = "in_progress"
    done = "done"


class TaskBase(BaseModel):
    title: str
    description: Optional[str] = None
    priority: PriorityEnum = PriorityEnum.medium
    status: StatusEnum = StatusEnum.pending
    due_date: Optional[date] = None
    category: Optional[str] = None

    @field_validator("title")
    @classmethod
    def title_not_empty(cls, v: str) -> str:
        if not v.strip():
            raise ValueError("Title must not be empty")
        return v.strip()


class TaskCreate(TaskBase):
    pass


class TaskUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    priority: Optional[PriorityEnum] = None
    status: Optional[StatusEnum] = None
    due_date: Optional[date] = None
    category: Optional[str] = None

    @field_validator("title")
    @classmethod
    def title_not_empty(cls, v: Optional[str]) -> Optional[str]:
        if v is not None and not v.strip():
            raise ValueError("Title must not be empty")
        return v.strip() if v else v


class TaskResponse(TaskBase):
    id: int
    created_at: datetime

    model_config = {"from_attributes": True}


class ErrorResponse(BaseModel):
    detail: str


# LLM response schemas
class CategorySuggestion(BaseModel):
    category: str
    tags: list[str]
    reasoning: str


class Subtask(BaseModel):
    title: str
    description: str


class DecomposeSuggestion(BaseModel):
    subtasks: list[Subtask]


class PrioritySuggestion(BaseModel):
    priority: PriorityEnum
    reasoning: str


class WorkloadSummary(BaseModel):
    summary: str
