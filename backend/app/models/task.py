from datetime import datetime, date
from sqlalchemy import String, Text, Enum, Date, DateTime, Integer
from sqlalchemy.orm import Mapped, mapped_column
from ..database import Base


class Task(Base):
    __tablename__ = "tasks"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    title: Mapped[str] = mapped_column(String(255), nullable=False)
    description: Mapped[str | None] = mapped_column(Text, nullable=True)
    priority: Mapped[str] = mapped_column(
        Enum("low", "medium", "high", name="priority_enum"), default="medium", nullable=False
    )
    status: Mapped[str] = mapped_column(
        Enum("pending", "in_progress", "done", name="status_enum"), default="pending", nullable=False
    )
    due_date: Mapped[date | None] = mapped_column(Date, nullable=True)
    category: Mapped[str | None] = mapped_column(String(100), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow, nullable=False)
