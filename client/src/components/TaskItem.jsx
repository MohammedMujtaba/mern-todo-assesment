import { useState } from 'react';
import { Checkbox, IconButton, Tooltip, Typography } from '@mui/material';
import RadioButtonUncheckedRoundedIcon from '@mui/icons-material/RadioButtonUncheckedRounded';
import CheckCircleOutlineRoundedIcon from '@mui/icons-material/CheckCircleOutlineRounded';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import DragIndicatorRoundedIcon from '@mui/icons-material/DragIndicatorRounded';
import { colors } from '../theme';
import { formatDate, isOverdue } from '../utils/date';

const TaskItem = ({ task, isDraggable, dragHandlers, isDragOver, onToggle, onEdit, onDelete }) => {
  const [isBusy, setIsBusy] = useState(false);
  const overdue = isOverdue(task);

  const runAction = async (action) => {
    setIsBusy(true);
    await action(task);
    setIsBusy(false);
  };

  return (
    <div
      draggable={isDraggable}
      {...dragHandlers}
      className="group flex items-center gap-1 sm:gap-2"
      style={{ opacity: isBusy ? 0.6 : 1 }}
    >
      {isDraggable && (
        <DragIndicatorRoundedIcon
          fontSize="small"
          className="cursor-grab opacity-30 group-hover:opacity-70"
        />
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
        style={{ borderColor: isDragOver ? colors.orange : colors.line }}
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
