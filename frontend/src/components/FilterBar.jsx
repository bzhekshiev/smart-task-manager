import { useCallback, useRef } from "react";

const STATUSES = [
  { value: "", label: "Все статусы" },
  { value: "pending", label: "Ожидает" },
  { value: "in_progress", label: "В работе" },
  { value: "done", label: "Готово" },
];

const PRIORITIES = [
  { value: "", label: "Все приоритеты" },
  { value: "high", label: "Высокий" },
  { value: "medium", label: "Средний" },
  { value: "low", label: "Низкий" },
];

export default function FilterBar({ filters, onChange, total }) {
  const debounceRef = useRef(null);

  const handleSearch = useCallback((e) => {
    const value = e.target.value;
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => onChange({ search: value }), 300);
  }, [onChange]);

  return (
    <div className="filter-bar">
      <input
        type="text"
        placeholder="🔍 Поиск по названию или описанию..."
        defaultValue={filters.search}
        onChange={handleSearch}
      />
      <select value={filters.status} onChange={(e) => onChange({ status: e.target.value })}>
        {STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
      </select>
      <select value={filters.priority} onChange={(e) => onChange({ priority: e.target.value })}>
        {PRIORITIES.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}
      </select>
      <span className="filter-count">{total} задач</span>
    </div>
  );
}
