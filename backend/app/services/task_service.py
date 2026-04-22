from datetime import date
from typing import Optional
from fastapi import HTTPException
from sqlalchemy.orm import Session
from ..models.task import Task
from ..repositories.task_repository import TaskRepository
from ..schemas.task import TaskCreate, TaskUpdate


class TaskService:
    def __init__(self, db: Session):
        self.repo = TaskRepository(db)

    def list_tasks(
        self,
        status: Optional[str] = None,
        priority: Optional[str] = None,
        search: Optional[str] = None,
        due_before: Optional[date] = None,
        due_after: Optional[date] = None,
    ) -> list[Task]:
        return self.repo.get_all(status, priority, search, due_before, due_after)

    def get_task(self, task_id: int) -> Task:
        task = self.repo.get_by_id(task_id)
        if not task:
            raise HTTPException(status_code=404, detail=f"Task {task_id} not found")
        return task

    def create_task(self, data: TaskCreate) -> Task:
        return self.repo.create(data)

    def update_task(self, task_id: int, data: TaskUpdate) -> Task:
        task = self.get_task(task_id)
        return self.repo.update(task, data)

    def delete_task(self, task_id: int) -> None:
        task = self.get_task(task_id)
        self.repo.delete(task)
