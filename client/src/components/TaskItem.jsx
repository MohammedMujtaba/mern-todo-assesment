import { useState } from 'react';
import { Checkbox, IconButton, Tooltip, Typography } from '@mui/material';
import RadioButtonUncheckedRoundedIcon from '@mui/icons-material/RadioButtonUncheckedRounded';
import CheckCircleOutlineRoundedIcon from '@mui/icons-material/CheckCircleOutlineRounded';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import DragIndicatorRoundedIcon from '@mui/icons-material/DragIndicatorRounded';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { colors } from '../theme';
import { formatDate, isOverdue } from '../utils/date';

const TaskItem = ({ task, isDraggable, onToggle, onEdit, onDelete }) => {
  const [isBusy, setIsBusy] = useState(false);
  const overdue = isOverdue(task);

  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task._id, disabled: !isDraggable });

  const runAction = async (action) => {
    setIsBusy(true);
    await action(task);
    setIsBusy(false);
  };

  return (
    <div
      ref={setNodeRef}
      role="listitem"
      className="group relative flex items-center gap-1 rounded-xl sm:gap-2"
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isBusy ? 0.6 : 1,
        zIndex: isDragging ? 10 : 'auto',
        background: isDragging ? '#fff' : 'transparent',
        boxShadow: isDragging ? '0 8px 20px rgba(0, 0, 0, 0.12)' : 'none',
      }}
    >
      {isDraggable && (
        <button
          ref={setActivatorNodeRef}
          {...attributes}
          {...listeners}
          aria-label="Drag to reorder"
          className="flex touch-none items-center rounded p-1 text-gray-400 hover:text-gray-600"
          style={{ cursor: isDragging ? 'grabbing' : 'grab' }}
        >
          <DragIndicatorRoundedIcon fontSize="small" />
        </button>
      )}

      <Checkbox
        checked={task.isCompleted}
        onChange={() => runAction(onToggle)}
        disabled={isBusy}
        icon={<RadioButtonUncheckedRoundedIcon sx={{ color: '#6B6B6B' }} />}
        checkedIcon={<CheckCircleOutlineRoundedIcon />}
        inputProps={{ 'aria-label': 'Toggle task status' }}
      />

      <div
        className="flex min-w-0 flex-1 items-center gap-2 border-b py-3"
        style={{ borderColor: isDragging ? 'transparent' : colors.line }}
      >
        <div className="min-w-0 flex-1">
          <Typography
            className="break-words"
            sx={{
              fontSize: { xs: 15, sm: 17 },
              color: task.isCompleted ? '#BDBDBD' : colors.text,
              textDecoration: task.isCompleted ? 'line-through' : 'none',
            }}
          >
            {task.title}
          </Typography>
          {task.dueDate && (
            <Typography variant="caption" sx={{ color: overdue ? '#D9534F' : colors.muted }}>
              {overdue ? 'Overdue' : 'Due'} {formatDate(task.dueDate)}
            </Typography>
          )}
        </div>

        <Tooltip title="Edit">
          <IconButton
            size="small"
            onClick={() => onEdit(task)}
            disabled={isBusy}
            className="sm:opacity-0 sm:group-hover:opacity-100"
          >
            <EditOutlinedIcon fontSize="small" sx={{ color: colors.muted }} />
          </IconButton>
        </Tooltip>
        <Tooltip title="Delete">
          <IconButton size="small" onClick={() => runAction(onDelete)} disabled={isBusy}>
            <DeleteOutlineRoundedIcon fontSize="small" sx={{ color: colors.red }} />
          </IconButton>
        </Tooltip>
      </div>
    </div>
  );
};

export default TaskItem;
