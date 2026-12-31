import { useState } from 'react';
import { Button, Divider, InputBase, Tooltip, Typography } from '@mui/material';
import { validateTaskTitle } from '../utils/validation';
import { colors } from '../theme';

const AddTaskForm = ({ onAdd }) => {
  const [title, setTitle] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');

  const handleTitleChange = (event) => {
    setTitle(event.target.value);
    if (error) setError('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const titleError = validateTaskTitle(title);
    setError(titleError);
    if (titleError) return;

    const newTask = { title: title.trim(), dueDate: dueDate || null };
    setTitle('');
    setDueDate('');
    setIsSaving(true);

    const isAdded = await onAdd(newTask);
    setIsSaving(false);

    if (!isAdded) {
      setTitle(newTask.title);
      setDueDate(dueDate);
    }
  };

  return (
    <div>
      <form
        onSubmit={handleSubmit}
        noValidate
        className="flex h-12 items-center overflow-hidden rounded-full border"
        style={{ background: colors.beige, borderColor: error ? '#D9534F' : 'transparent' }}
      >
        <InputBase
          value={title}
          onChange={handleTitleChange}
          placeholder="What do you need to do?"
          inputProps={{ 'aria-label': 'Task title', 'aria-invalid': Boolean(error) }}
          className="flex-1 pl-5"
          sx={{ fontSize: { xs: 15, sm: 18 } }}
        />
        <Divider
          orientation="vertical"
          flexItem
          className="hidden sm:block"
          sx={{ my: 1.5, mr: 2, borderColor: colors.line }}
        />
        <Tooltip title="Due date (optional)">
          <InputBase
            type="date"
            value={dueDate}
            onChange={(event) => setDueDate(event.target.value)}
            inputProps={{ 'aria-label': 'Due date' }}
            className="mr-2 hidden sm:flex"
            sx={{ fontSize: 13, color: dueDate ? colors.text : colors.muted, width: 130 }}
          />
        </Tooltip>
        <Button
          type="submit"
          variant="contained"
          color="secondary"
          disableElevation
          disabled={isSaving}
          className="h-full"
          sx={{
            borderRadius: 0,
            px: { xs: 2.5, sm: 3.5 },
            fontSize: 18,
            fontWeight: 600,
            letterSpacing: 1,
          }}
        >
          ADD
        </Button>
      </form>
      {error && (
        <Typography variant="caption" color="error" className="mt-1 block pl-5">
          {error}
        </Typography>
      )}
    </div>
  );
};

export default AddTaskForm;
