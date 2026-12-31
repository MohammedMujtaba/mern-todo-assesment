export const toInputDate = (date) => (date ? date.slice(0, 10) : '');

export const formatDate = (date) =>
  new Date(date).toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });

export const isOverdue = (task) => {
  if (!task.dueDate || task.isCompleted) return false;
  const today = new Date().toLocaleDateString('en-CA');
  return toInputDate(task.dueDate) < today;
};
