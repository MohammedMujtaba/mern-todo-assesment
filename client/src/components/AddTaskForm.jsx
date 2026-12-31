import { useState } from 'react';
import { Button, InputBase, Tooltip } from '@mui/material';
import { colors } from '../theme';

const AddTaskForm = ({ onAdd }) => {
  const [title, setTitle] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!title.trim()) return;

    setIsSaving(true);
    const isAdded = await onAdd({ title: title.trim(), dueDate: dueDate || null });
    setIsSaving(false);

    if (isAdded) {
      setTitle('');
      setDueDate('');
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex h-12 items-center overflow-hidden rounded-full"
      style={{ background: colors.beige }}
    >
      <InputBase
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        placeholder="What do you need to do?"
        inputProps={{ maxLength: 200, 'aria-label': 'Task title' }}
        className="flex-1 pl-5"
        sx={{ fontSize: { xs: 15, sm: 18 } }}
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
        sx={{ borderRadius: 0, px: { xs: 2.5, sm: 3.5 }, fontSize: 18, fontWeight: 600, letterSpacing: 1 }}
      >
        ADD
      </Button>
    </form>
  );
};

export default AddTaskForm;
