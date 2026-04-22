from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from ..database import get_db
from ..schemas.task import CategorySuggestion, DecomposeSuggestion, PrioritySuggestion, WorkloadSummary
from ..services.task_service import TaskService
from ..services.llm_service import LLMService

router = APIRouter(prefix="/llm", tags=["llm"])


def get_task_service(db: Session = Depends(get_db)) -> TaskService:
    return TaskService(db)


@router.post("/tasks/{task_id}/categorize", response_model=CategorySuggestion)
def categorize_task(task_id: int, task_svc: TaskService = Depends(get_task_service)):
    task = task_svc.get_task(task_id)
    return LLMService().suggest_category(task)


@router.post("/tasks/{task_id}/decompose", response_model=DecomposeSuggestion)
def decompose_task(task_id: int, task_svc: TaskService = Depends(get_task_service)):
    task = task_svc.get_task(task_id)
    return LLMService().decompose_task(task)


@router.post("/tasks/{task_id}/suggest-priority", response_model=PrioritySuggestion)
def suggest_priority(task_id: int, task_svc: TaskService = Depends(get_task_service)):
    task = task_svc.get_task(task_id)
    return LLMService().suggest_priority(task)


@router.post("/workload-summary", response_model=WorkloadSummary)
def workload_summary(task_svc: TaskService = Depends(get_task_service)):
    tasks = task_svc.list_tasks()
    return LLMService().workload_summary(tasks)
