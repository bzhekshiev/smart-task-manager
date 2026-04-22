import { useState, useEffect, useCallback } from "react";
import { getTasks, createTask, updateTask, deleteTask } from "./api/client";
import FilterBar from "./components/FilterBar";
import TaskList from "./components/TaskList";
import TaskForm from "./components/TaskForm";
import WorkloadSummary from "./components/WorkloadSummary";

const INITIAL_FILTERS = { status: "", priority: "", search: "" };

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Modals
  const [showForm, setShowForm] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [showSummary, setShowSummary] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  const fetchTasks = useCallback(async (f = filters) => {
    setLoading(true);
    setError("");
    try {
      const params = {};
      if (f.status) params.status = f.status;
      if (f.priority) params.priority = f.priority;
      if (f.search) params.search = f.search;
      const data = await getTasks(params);
      setTasks(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => { fetchTasks(filters); }, [filters]);

  const handleFilterChange = (patch) =>
    setFilters((f) => ({ ...f, ...patch }));

  const handleCreate = async (data) => {
    const created = await createTask(data);
    setTasks((prev) => [created, ...prev]);
  };

  const handleUpdate = async (data) => {
    const updated = await updateTask(editingTask.id, data);
    setTasks((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
  };

  const handleDelete = async () => {
    try {
      await deleteTask(deleteConfirm.id);
      setTasks((prev) => prev.filter((t) => t.id !== deleteConfirm.id));
      setDeleteConfirm(null);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleTaskUpdated = (updated) => {
    // If a subtask was created, refetch all
    if (!updated) { fetchTasks(); return; }
    setTasks((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
    fetchTasks();
  };

  const openEdit = (task) => { setEditingTask(task); setShowForm(true); };
  const closeForm = () => { setShowForm(false); setEditingTask(null); };

  return (
    <div className="app">
      <header className="header">
        <h1>✦ <span>Smart</span> Tasks</h1>
        <div style={{ display: "flex", gap: 10 }}>
          <button className="btn-secondary" onClick={() => setShowSummary(true)}>
            ✦ Сводка нагрузки
          </button>
          <button className="btn-primary" onClick={() => setShowForm(true)}>
            + Новая задача
          </button>
        </div>
      </header>

      <main className="main">
        <FilterBar filters={filters} onChange={handleFilterChange} total={tasks.length} />

        {loading && (
          <div style={{ textAlign: "center", padding: 40, color: "var(--text-muted)" }}>
            <span className="spinner" style={{ width: 24, height: 24, borderWidth: 3 }} />
          </div>
        )}
        {!loading && (
          <TaskList
            tasks={tasks}
            onEdit={openEdit}
            onDelete={setDeleteConfirm}
            onUpdated={handleTaskUpdated}
          />
        )}
      </main>

      {showForm && (
        <TaskForm
          task={editingTask}
          onSave={editingTask ? handleUpdate : handleCreate}
          onClose={closeForm}
        />
      )}

      {showSummary && <WorkloadSummary onClose={() => setShowSummary(false)} />}

      {deleteConfirm && (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && setDeleteConfirm(null)}>
          <div className="modal" style={{ maxWidth: 380 }}>
            <div className="modal-header">
              <h2>Удалить задачу?</h2>
              <button className="btn-ghost" onClick={() => setDeleteConfirm(null)}>✕</button>
            </div>
            <div className="modal-body">
              <p style={{ color: "var(--text-muted)", marginBottom: 20 }}>
                «{deleteConfirm.title}» будет удалена без возможности восстановления.
              </p>
              <div className="form-footer">
                <button className="btn-secondary" onClick={() => setDeleteConfirm(null)}>Отмена</button>
                <button className="btn-danger" style={{ border: "1px solid var(--danger)" }} onClick={handleDelete}>
                  Удалить
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {error && (
        <div className="toast" onClick={() => setError("")}>
          ⚠ {error}
        </div>
      )}
    </div>
  );
}
