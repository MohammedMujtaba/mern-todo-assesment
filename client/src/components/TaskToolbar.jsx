import { InputAdornment, MenuItem, TextField } from '@mui/material';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';

const STATUS_OPTIONS = [
  { value: 'all', label: 'All' },
  { value: 'pending', label: 'Pending' },
  { value: 'completed', label: 'Completed' },
];

const SORT_OPTIONS = [
  { value: 'custom', label: 'My order' },
  { value: 'newest', label: 'Newest' },
  { value: 'oldest', label: 'Oldest' },
  { value: 'dueDate', label: 'Due date' },
  { value: 'title', label: 'A - Z' },
];

const TaskToolbar = ({ search, onSearchChange, status, onStatusChange, sort, onSortChange }) => (
  <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
    <TextField
      size="small"
      placeholder="Search tasks"
      value={search}
      onChange={(event) => onSearchChange(event.target.value)}
      className="flex-1"
      slotProps={{
        input: {
          startAdornment: (
            <InputAdornment position="start">
              <SearchRoundedIcon fontSize="small" />
            </InputAdornment>
          ),
        },
      }}
    />
    <div className="flex gap-3">
      <TextField
        select
        size="small"
        label="Status"
        value={status}
        onChange={(event) => onStatusChange(event.target.value)}
        className="flex-1 sm:w-36"
      >
        {STATUS_OPTIONS.map((option) => (
          <MenuItem key={option.value} value={option.value}>
            {option.label}
          </MenuItem>
        ))}
      </TextField>
      <TextField
        select
        size="small"
        label="Sort by"
        value={sort}
        onChange={(event) => onSortChange(event.target.value)}
        className="flex-1 sm:w-36"
      >
        {SORT_OPTIONS.map((option) => (
          <MenuItem key={option.value} value={option.value}>
            {option.label}
          </MenuItem>
        ))}
      </TextField>
    </div>
  </div>
);

export default TaskToolbar;
