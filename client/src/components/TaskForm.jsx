import { useState } from 'react';

const emptyForm = { title: '', category: 'Personal', dueDate: '' };

function TaskForm({ onAdd }) {
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
      setError('Please enter a task');
      return;
    }

    setSaving(true);
    const ok = await onAdd({ ...form, title: form.title.trim() });
    setSaving(false);

    // keep the category so adding a few tasks in a row is quicker
    if (ok) setForm({ ...emptyForm, category: form.category });
  };

  return (
    <form className="task-form" onSubmit={handleSubmit}>
      <input
        className="task-form-title"
        name="title"
        placeholder="What needs to be done?"
        value={form.title}
        onChange={handleChange}
        maxLength={200}
      />
      <select name="category" value={form.category} onChange={handleChange}>
        <option value="Personal">Personal</option>
        <option value="Professional">Professional</option>
      </select>
      <input type="date" name="dueDate" value={form.dueDate} onChange={handleChange} />
      <button className="btn btn-primary" disabled={saving}>
        {saving ? 'Adding...' : 'Add task'}
      </button>
      {error && <p className="field-error">{error}</p>}
    </form>
  );
}

export default TaskForm;
