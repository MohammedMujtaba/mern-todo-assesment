import { useState } from 'react';

// due dates are saved as midnight UTC, so format them in UTC too
// otherwise people behind UTC see the day before
function formatDate(date) {
  return new Date(date).toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

function isOverdue(task) {
  if (!task.dueDate || task.completed) return false;
  const today = new Date().toLocaleDateString('en-CA'); // yyyy-mm-dd
  return task.dueDate.slice(0, 10) < today;
}

function TaskItem({
  task,
  removing,
  draggable,
  dragging,
  dragOver,
  onDragStart,
  onDragOver,
  onDrop,
  onDragEnd,
  onToggle,
  onEdit,
  onDelete,
}) {
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({});

  const startEdit = () => {
    setForm({
      title: task.title,
      category: task.category,
      dueDate: task.dueDate ? task.dueDate.slice(0, 10) : '',
    });
    setEditing(true);
  };

  const saveEdit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;

    setBusy(true);
    const ok = await onEdit(task._id, { ...form, title: form.title.trim() });
    setBusy(false);
    if (ok) setEditing(false);
  };

  const handleToggle = async () => {
    setBusy(true);
    await onToggle(task._id);
    setBusy(false);
  };

  const handleDelete = async () => {
    setBusy(true);
    const ok = await onDelete(task._id);
    if (!ok) setBusy(false);
  };

  const classes = ['task'];
  if (task.completed) classes.push('done');
  if (removing) classes.push('removing');
  if (dragging) classes.push('dragging');
  if (dragOver) classes.push('drag-over');

  if (editing) {
    return (
      <li className="task editing">
        <form className="edit-form" onSubmit={saveEdit}>
          <input
            autoFocus
            value={form.title}
            maxLength={200}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
          />
          <select
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
          >
            <option value="Personal">Personal</option>
            <option value="Professional">Professional</option>
          </select>
          <input
            type="date"
            value={form.dueDate}
            onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
          />
          <div className="edit-actions">
            <button className="btn btn-primary btn-sm" disabled={busy}>
              Save
            </button>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => setEditing(false)}>
              Cancel
            </button>
          </div>
        </form>
      </li>
    );
  }

  return (
    <li
      className={classes.join(' ')}
      draggable={draggable}
      onDragStart={(e) => {
        e.dataTransfer.effectAllowed = 'move';
        onDragStart();
      }}
      onDragOver={(e) => {
        e.preventDefault();
        onDragOver();
      }}
      onDrop={(e) => {
        e.preventDefault();
        onDrop();
      }}
      onDragEnd={onDragEnd}
    >
      {draggable && (
        <span className="drag-handle" title="Drag to reorder">
          ⋮⋮
        </span>
      )}

      <input
        type="checkbox"
        className="task-check"
        checked={task.completed}
        onChange={handleToggle}
        disabled={busy}
        aria-label="Mark as completed"
      />

      <div className="task-body">
        <span className="task-title">{task.title}</span>
        <div className="task-meta">
          <span className={`badge badge-${task.category.toLowerCase()}`}>{task.category}</span>
          {task.dueDate && (
            <span className={`due ${isOverdue(task) ? 'overdue' : ''}`}>
              {isOverdue(task) ? 'Overdue · ' : 'Due '}
              {formatDate(task.dueDate)}
            </span>
          )}
        </div>
      </div>

      <div className="task-actions">
        <button className="icon-btn" onClick={startEdit} disabled={busy} title="Edit">
          Edit
        </button>
        <button className="icon-btn danger" onClick={handleDelete} disabled={busy} title="Delete">
          Delete
        </button>
      </div>
    </li>
  );
}

export default TaskItem;
