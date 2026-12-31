import { useEffect, useState } from 'react';
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  TextField,
} from '@mui/material';
import { toInputDate } from '../utils/date';

const EditTaskDialog = ({ task, onClose, onSave }) => {
  const [form, setForm] = useState({ title: '', category: 'Personal', dueDate: '' });
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (task) {
      setForm({ title: task.title, category: task.category, dueDate: toInputDate(task.dueDate) });
    }
  }, [task]);

  const handleChange = (event) => {
    setForm({ ...form, [event.target.name]: event.target.value });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setIsSaving(true);
    const isSaved = await onSave(task._id, {
      title: form.title.trim(),
      category: form.category,
      dueDate: form.dueDate || null,
    });
    setIsSaving(false);
    if (isSaved) onClose();
  };

  return (
    <Dialog open={Boolean(task)} onClose={onClose} fullWidth maxWidth="xs">
      <form onSubmit={handleSubmit}>
        <DialogTitle>Edit task</DialogTitle>
        <DialogContent className="flex flex-col gap-4" sx={{ pt: '8px !important' }}>
          <TextField
            name="title"
            label="Title"
            value={form.title}
            onChange={handleChange}
            required
            autoFocus
            slotProps={{ htmlInput: { maxLength: 200 } }}
          />
          <TextField select name="category" label="Category" value={form.category} onChange={handleChange}>
            <MenuItem value="Personal">Personal</MenuItem>
            <MenuItem value="Professional">Professional</MenuItem>
          </TextField>
          <TextField
            type="date"
            name="dueDate"
            label="Due date"
            value={form.dueDate}
            onChange={handleChange}
            slotProps={{ inputLabel: { shrink: true } }}
          />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={onClose} color="inherit">
            Cancel
          </Button>
          <Button type="submit" variant="contained" disableElevation disabled={isSaving || !form.title.trim()}>
            Save
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};

export default EditTaskDialog;
