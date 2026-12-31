import { LinearProgress, Typography } from '@mui/material';
import { colors } from '../theme';

const TaskStats = ({ stats }) => {
  if (!stats) return null;

  const progress = stats.total ? Math.round((stats.completed / stats.total) * 100) : 0;

  const items = [
    { label: 'Total', value: stats.total },
    { label: 'Pending', value: stats.pending },
    { label: 'Completed', value: stats.completed },
    { label: 'Overdue', value: stats.overdue, color: stats.overdue ? '#D9534F' : undefined },
  ];

  return (
    <div>
      <div className="grid grid-cols-4 gap-2">
        {items.map((item) => (
          <div key={item.label} className="text-center">
            <Typography sx={{ fontSize: 20, fontWeight: 600, color: item.color }}>{item.value}</Typography>
            <Typography variant="caption" color="text.secondary">
              {item.label}
            </Typography>
          </div>
        ))}
      </div>
      <div className="mt-2 flex items-center gap-3">
        <LinearProgress
          variant="determinate"
          value={progress}
          className="flex-1"
          sx={{ height: 6, borderRadius: 3, background: colors.beige }}
        />
        <Typography variant="caption" color="text.secondary">
          {progress}% done
        </Typography>
      </div>
    </div>
  );
};

export default TaskStats;
