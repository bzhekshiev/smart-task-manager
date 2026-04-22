import { useState } from "react";

const EMPTY = {
  title: "",
  description: "",
  priority: "medium",
  status: "pending",
  due_date: "",
  category: "",
};

export default function TaskForm({ task, onSave, onClose }) {
  const [form, setForm] = useState(task ? {
    title: task.title,
    description: task.description || "",
    priority: task.priority,
    status: task.status,
    due_date: task.due_date || "",
    category: task.category || "",
  } : { ...EMPTY });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) { setError("Название обязательно"); return; }
    setLoading(true);
    setError("");
    try {
      const payload = {
        title: form.title.trim(),
        description: form.description || null,
        priority: form.priority,
        status: form.status,
        due_date: form.due_date || null,
        category: form.category || null,
      };
      await onSave(payload);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <h2>{task ? "Редактировать задачу" : "Новая задача"}</h2>
          <button className="btn-ghost" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Название *</label>
              <input value={form.title} onChange={set("title")} placeholder="Что нужно сделать?" autoFocus />
            </div>
            <div className="form-group">
              <label>Описание</label>
              <textarea value={form.description} onChange={set("description")} placeholder="Подробное описание..." />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Приоритет</label>
                <select value={form.priority} onChange={set("priority")}>
                  <option value="low">Низкий</option>
                  <option value="medium">Средний</option>
                  <option value="high">Высокий</option>
                </select>
              </div>
              <div className="form-group">
                <label>Статус</label>
                <select value={form.status} onChange={set("status")}>
                  <option value="pending">Ожидает</option>
                  <option value="in_progress">В работе</option>
                  <option value="done">Готово</option>
                </select>
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Срок выполнения</label>
                <input type="date" value={form.due_date} onChange={set("due_date")} />
              </div>
              <div className="form-group">
                <label>Категория</label>
                <input value={form.category} onChange={set("category")} placeholder="Например: Работа" />
              </div>
            </div>
            {error && <p className="form-error">{error}</p>}
            <div className="form-footer">
              <button type="button" className="btn-secondary" onClick={onClose}>Отмена</button>
              <button type="submit" className="btn-primary" disabled={loading}>
                {loading && <span className="spinner" />}
                {task ? "Сохранить" : "Создать"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
