import TaskCard from "./TaskCard";

export default function TaskList({ tasks, onEdit, onDelete, onUpdated }) {
  if (tasks.length === 0) {
    return (
      <div className="task-list-empty">
        <p style={{ fontSize: 40, marginBottom: 12 }}>📋</p>
        <p>Задач не найдено. Создайте первую!</p>
      </div>
    );
  }

  return (
    <div className="task-list">
      {tasks.map((task) => (
        <TaskCard
          key={task.id}
          task={task}
          onEdit={onEdit}
          onDelete={onDelete}
          onUpdated={onUpdated}
        />
      ))}
    </div>
  );
}
