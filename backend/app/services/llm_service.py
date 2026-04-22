import json
from datetime import date, datetime
from typing import Optional
import anthropic
from fastapi import HTTPException
from ..config import settings
from ..models.task import Task
from ..schemas.task import CategorySuggestion, DecomposeSuggestion, PrioritySuggestion, WorkloadSummary


class LLMService:
    MODEL = "claude-sonnet-4-6"
    MAX_TOKENS = 1024

    def __init__(self):
        if not settings.anthropic_api_key:
            raise HTTPException(
                status_code=503,
                detail="LLM service unavailable: ANTHROPIC_API_KEY is not configured",
            )
        self.client = anthropic.Anthropic(api_key=settings.anthropic_api_key)

    def _call(self, system: str, user: str) -> str:
        message = self.client.messages.create(
            model=self.MODEL,
            max_tokens=self.MAX_TOKENS,
            system=system,
            messages=[{"role": "user", "content": user}],
        )
        return message.content[0].text

    def _parse_json(self, raw: str, context: str) -> dict:
        """Extract JSON from LLM response, handling markdown code blocks."""
        text = raw.strip()
        if "```" in text:
            start = text.find("```")
            end = text.rfind("```")
            inner = text[start + 3 : end].strip()
            if inner.startswith("json"):
                inner = inner[4:].strip()
            text = inner
        try:
            return json.loads(text)
        except json.JSONDecodeError as e:
            raise HTTPException(
                status_code=502,
                detail=f"LLM returned invalid JSON for {context}: {e}",
            )

    def suggest_category(self, task: Task) -> CategorySuggestion:
        system = (
            "You are a task categorization assistant. "
            "Given a task title and description, suggest a concise category and relevant tags. "
            "Respond ONLY with valid JSON matching this schema: "
            '{"category": string, "tags": [string], "reasoning": string}. '
            "Category should be a short noun phrase (e.g. 'Development', 'Marketing', 'Health'). "
            "Tags should be 2-4 short lowercase keywords."
        )
        user = f"Task title: {task.title}\nDescription: {task.description or 'No description'}"
        raw = self._call(system, user)
        data = self._parse_json(raw, "categorize")
        return CategorySuggestion(**data)

    def decompose_task(self, task: Task) -> DecomposeSuggestion:
        system = (
            "You are a project planning assistant. "
            "Break down the given task into 3-7 concrete, actionable subtasks. "
            "Each subtask should be independently completable. "
            "Respond ONLY with valid JSON matching this schema: "
            '{"subtasks": [{"title": string, "description": string}]}. '
            "Keep each subtask title under 60 characters."
        )
        user = f"Task title: {task.title}\nDescription: {task.description or 'No description'}"
        raw = self._call(system, user)
        data = self._parse_json(raw, "decompose")
        return DecomposeSuggestion(**data)

    def suggest_priority(self, task: Task) -> PrioritySuggestion:
        due_info = f"Due date: {task.due_date.isoformat()}" if task.due_date else "No due date"
        today = date.today().isoformat()
        system = (
            "You are a task prioritization assistant. "
            "Suggest the appropriate priority level for a task based on its description and deadline. "
            f"Today's date is {today}. "
            "Respond ONLY with valid JSON matching this schema: "
            '{"priority": "low"|"medium"|"high", "reasoning": string}. '
            "Be concise in reasoning (1-2 sentences)."
        )
        user = (
            f"Task title: {task.title}\n"
            f"Description: {task.description or 'No description'}\n"
            f"{due_info}"
        )
        raw = self._call(system, user)
        data = self._parse_json(raw, "suggest_priority")
        return PrioritySuggestion(**data)

    def workload_summary(self, tasks: list[Task]) -> WorkloadSummary:
        today = date.today()
        task_lines = []
        for t in tasks:
            due = t.due_date.isoformat() if t.due_date else "no due date"
            overdue = ""
            if t.due_date and t.due_date < today and t.status != "done":
                overdue = " [OVERDUE]"
            task_lines.append(
                f"- [{t.status}] [{t.priority}] {t.title} ({due}{overdue})"
            )
        tasks_text = "\n".join(task_lines) if task_lines else "No tasks."
        system = (
            "You are a productivity assistant. "
            "Given a user's task list, provide a natural-language workload summary. "
            "Include: overdue tasks, upcoming deadlines (within 7 days), "
            "distribution by status and priority, and one actionable recommendation. "
            "Be concise but informative (3-5 sentences). "
            "Respond with plain text only."
        )
        user = f"Today is {today.isoformat()}.\n\nTask list:\n{tasks_text}"
        summary = self._call(system, user)
        return WorkloadSummary(summary=summary.strip())
