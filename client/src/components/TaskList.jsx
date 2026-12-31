import { useState } from 'react';
import TaskItem from './TaskItem';

function TaskList({ tasks, loading, removing, draggable, onToggle, onEdit, onDelete, onReorder }) {
  const [dragId, setDragId] = useState(null);
  const [overId, setOverId] = useState(null);

  if (loading && tasks.length === 0) {
    return (
      <div className="task-list">
        {[1, 2, 3].map((n) => (
          <div key={n} className="task-skeleton" />
        ))}
      </div>
    );
  }

  if (tasks.length === 0) {
    return <div className="empty">No tasks here. Add one above!</div>;
  }

  const handleDrop = (targetId) => {
    if (!dragId || dragId === targetId) return;

    const list = [...tasks];
    const from = list.findIndex((t) => t._id === dragId);
    const to = list.findIndex((t) => t._id === targetId);
    const [moved] = list.splice(from, 1);
    list.splice(to, 0, moved);

    onReorder(list);
  };

  const resetDrag = () => {
    setDragId(null);
    setOverId(null);
  };

  return (
    <ul className={`task-list ${loading ? 'is-loading' : ''}`}>
      {tasks.map((task) => (
        <TaskItem
          key={task._id}
          task={task}
          removing={removing.includes(task._id)}
          draggable={draggable}
          dragging={dragId === task._id}
          dragOver={overId === task._id && dragId !== task._id}
          onDragStart={() => setDragId(task._id)}
          onDragOver={() => setOverId(task._id)}
          onDrop={() => {
            handleDrop(task._id);
            resetDrag();
          }}
          onDragEnd={resetDrag}
          onToggle={onToggle}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </ul>
  );
}

export default TaskList;
