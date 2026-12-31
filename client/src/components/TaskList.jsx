import { useState } from 'react';
import { TransitionGroup } from 'react-transition-group';
import { Button, Collapse, Skeleton, Typography } from '@mui/material';
import DeleteSweepOutlinedIcon from '@mui/icons-material/DeleteSweepOutlined';
import TaskItem from './TaskItem';
import { colors } from '../theme';

const TaskList = ({
  tasks,
  isLoading,
  isFiltered,
  isDraggable,
  hasCompleted,
  onToggle,
  onEdit,
  onDelete,
  onReorder,
  onClearCompleted,
}) => {
  const [draggedId, setDraggedId] = useState(null);
  const [dragOverId, setDragOverId] = useState(null);

  const moveTask = (targetId) => {
    if (!draggedId || draggedId === targetId) return;

    const reordered = [...tasks];
    const fromIndex = reordered.findIndex((task) => task._id === draggedId);
    const toIndex = reordered.findIndex((task) => task._id === targetId);
    const [movedTask] = reordered.splice(fromIndex, 1);
    reordered.splice(toIndex, 0, movedTask);

    onReorder(reordered);
  };

  const resetDrag = () => {
    setDraggedId(null);
    setDragOverId(null);
  };

  const getDragHandlers = (task) => ({
    onDragStart: () => setDraggedId(task._id),
    onDragOver: (event) => {
      event.preventDefault();
      setDragOverId(task._id);
    },
    onDrop: (event) => {
      event.preventDefault();
      moveTask(task._id);
      resetDrag();
    },
    onDragEnd: resetDrag,
  });

  const renderContent = () => {
    if (isLoading) {
      return [1, 2, 3].map((key) => <Skeleton key={key} height={52} />);
    }

    if (tasks.length === 0) {
      return (
        <Typography color="text.secondary" className="py-10 text-center">
          {isFiltered ? 'No matching tasks' : 'No tasks here yet'}
        </Typography>
      );
    }

    return (
      <TransitionGroup>
        {tasks.map((task) => (
          <Collapse key={task._id}>
            <TaskItem
              task={task}
              isDraggable={isDraggable}
              isDragOver={dragOverId === task._id && draggedId !== task._id}
              dragHandlers={isDraggable ? getDragHandlers(task) : {}}
              onToggle={onToggle}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          </Collapse>
        ))}
      </TransitionGroup>
    );
  };

  return (
    <div
      className="rounded-3xl px-3 pb-4 pt-3 sm:px-6"
      style={{ background: colors.beige, minHeight: 320 }}
    >
      {renderContent()}

      <div className="mt-6 flex justify-end">
        <Button
          size="small"
          onClick={onClearCompleted}
          disabled={!hasCompleted}
          startIcon={<DeleteSweepOutlinedIcon />}
        >
          Clear Completed
        </Button>
      </div>
    </div>
  );
};

export default TaskList;
