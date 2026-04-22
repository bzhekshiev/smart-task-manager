import { useState } from "react";
import { categorizeTask, decomposeTask, suggestPriority, updateTask } from "../api/client";

const PRIORITY_LABEL = { low: "Низкий", medium: "Средний", high: "Высокий" };
const STATUS_LABEL = { pending: "Ожидает", in_progress: "В работе", done: "Готово" };

function isOverdue(due_date, status) {
  if (!due_date || status === "done") return false;
  return new Date(due_date) < new Date(new Date().toDateString());
}

function LLMSuggestion({ title, children, onAccept, onDismiss, acceptLabel = "Принять" }) {
  return (
    <div className="llm-suggestion">
      <div className="llm-suggestion-header">✦ AI — {title}</div>
      <div className="llm-suggestion-content">{children}</div>
      <div className="llm-actions">
        <button className="btn-primary btn-sm" onClick={onAccept}>{acceptLabel}</button>
        <button className="btn-secondary btn-sm" onClick={onDismiss}>Отклонить</button>
      </div>
    </div>
  );
}

export default function TaskCard({ task, onEdit, onDelete, onUpdated }) {
  const [llm, setLlm] = useState(null); // { type, data }
  const [llmLoading, setLlmLoading] = useState(null); // 'categorize' | 'decompose' | 'priority'

  const runLlm = async (type, fn) => {
    setLlm(null);
    setLlmLoading(type);
    try {
      const data = await fn(task.id);
      setLlm({ type, data });
    } catch (err) {
      alert(`LLM ошибка: ${err.message}`);
    } finally {
      setLlmLoading(null);
    }
  };

  const acceptCategory = async () => {
    try {
      const updated = await updateTask(task.id, { category: llm.data.category });
      onUpdated(updated);
      setLlm(null);
    } catch (err) { alert(err.message); }
  };

  const acceptPriority = async () => {
    try {
      const updated = await updateTask(task.id, { priority: llm.data.priority });
      onUpdated(updated);
      setLlm(null);
    } catch (err) { alert(err.message); }
  };

  const acceptSubtasks = async () => {
    // Create each subtask as a new task
    try {
      const { createTask } = await import("../api/client");
      for (const st of llm.data.subtasks) {
        await createTask({
          title: st.title,
          description: st.description,
          priority: task.priority,
          status: "pending",
          category: task.category,
        });
      }
      onUpdated(task); // trigger refresh
      setLlm(null);
    } catch (err) { alert(err.message); }
  };

  const overdue = isOverdue(task.due_date, task.status);

  return (
    <div className={`task-card status-${task.status}`}>
      <div className="task-card-header">
        <div className={`task-title ${task.status === "done" ? "done" : ""}`}>{task.title}</div>
      </div>

      <div className="task-meta">
        <span className={`badge badge-priority-${task.priority}`}>{PRIORITY_LABEL[task.priority]}</span>
        <span className={`badge badge-status-${task.status}`}>{STATUS_LABEL[task.status]}</span>
        {task.category && <span className="badge badge-category">{task.category}</span>}
        {task.due_date && (
          <span className={`task-due ${overdue ? "overdue" : ""}`}>
            {overdue ? "⚠ Просрочено: " : "📅 "}{task.due_date}
          </span>
        )}
      </div>

      {task.description && <p className="task-description">{task.description}</p>}

      {/* LLM suggestions */}
      {llm?.type === "categorize" && (
        <LLMSuggestion title="Категория" onAccept={acceptCategory} onDismiss={() => setLlm(null)} acceptLabel="Применить категорию">
          <p><strong>Категория:</strong> {llm.data.category}</p>
          <p><strong>Теги:</strong> {llm.data.tags.join(", ")}</p>
          <p className="llm-reasoning">{llm.data.reasoning}</p>
        </LLMSuggestion>
      )}

      {llm?.type === "priority" && (
        <LLMSuggestion title="Приоритет" onAccept={acceptPriority} onDismiss={() => setLlm(null)} acceptLabel="Применить приоритет">
          <p><strong>Рекомендуемый приоритет:</strong> {PRIORITY_LABEL[llm.data.priority]}</p>
          <p className="llm-reasoning">{llm.data.reasoning}</p>
        </LLMSuggestion>
      )}

      {llm?.type === "decompose" && (
        <LLMSuggestion title="Подзадачи" onAccept={acceptSubtasks} onDismiss={() => setLlm(null)} acceptLabel="Создать все подзадачи">
          <ul>
            {llm.data.subtasks.map((st, i) => (
              <li key={i}><strong>{st.title}</strong> — {st.description}</li>
            ))}
          </ul>
        </LLMSuggestion>
      )}

      <div className="task-actions">
        <button
          className="btn-secondary btn-sm"
          disabled={llmLoading === "categorize"}
          onClick={() => runLlm("categorize", categorizeTask)}
        >
          {llmLoading === "categorize" ? <span className="spinner" /> : "✦"} Категория
        </button>
        <button
          className="btn-secondary btn-sm"
          disabled={llmLoading === "priority"}
          onClick={() => runLlm("priority", suggestPriority)}
        >
          {llmLoading === "priority" ? <span className="spinner" /> : "✦"} Приоритет
        </button>
        <button
          className="btn-secondary btn-sm"
          disabled={llmLoading === "decompose"}
          onClick={() => runLlm("decompose", decomposeTask)}
        >
          {llmLoading === "decompose" ? <span className="spinner" /> : "✦"} Декомпозиция
        </button>

        <div className="task-actions-right">
          <button className="btn-secondary btn-sm" onClick={() => onEdit(task)}>✏ Изменить</button>
          <button className="btn-danger btn-sm" onClick={() => onDelete(task)}>✕</button>
        </div>
      </div>
    </div>
  );
}
