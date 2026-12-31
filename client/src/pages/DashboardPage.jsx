import { useState } from 'react';
import { Alert, Button, Snackbar } from '@mui/material';
import Header from '../components/Header';
import CategoryTabs from '../components/CategoryTabs';
import AddTaskForm from '../components/AddTaskForm';
import TaskStats from '../components/TaskStats';
import TaskToolbar from '../components/TaskToolbar';
import TaskList from '../components/TaskList';
import EditTaskDialog from '../components/EditTaskDialog';
import useTasks from '../hooks/useTasks';
import useDebounce from '../hooks/useDebounce';
import { getErrorMessage } from '../services/api';

const DashboardPage = () => {
  const [category, setCategory] = useState('Personal');
  const [status, setStatus] = useState('all');
  const [sort, setSort] = useState('custom');
  const [searchText, setSearchText] = useState('');
  const [editingTask, setEditingTask] = useState(null);
  const [notification, setNotification] = useState(null);

  const search = useDebounce(searchText);

  const {
    tasks,
    stats,
    isLoading,
    error,
    fetchTasks,
    createTask,
    updateTask,
    toggleTaskStatus,
    deleteTask,
    deleteCompletedTasks,
    reorderTasks,
  } = useTasks({ category, status, search, sort });

  const handleAction = async (action, successMessage) => {
    try {
      await action();
      if (successMessage) setNotification({ severity: 'success', message: successMessage });
      return true;
    } catch (err) {
      setNotification({ severity: 'error', message: getErrorMessage(err) });
      return false;
    }
  };

  const handleAdd = (data) => handleAction(() => createTask({ ...data, category }));

  const handleToggle = (task) => handleAction(() => toggleTaskStatus(task._id));

  const handleDelete = (task) => handleAction(() => deleteTask(task._id), 'Task deleted');

  const handleSave = (id, data) => handleAction(() => updateTask(id, data), 'Task updated');

  const handleReorder = (reorderedTasks) => handleAction(() => reorderTasks(reorderedTasks));

  const handleClearCompleted = () =>
    handleAction(async () => {
      const { deletedCount } = await deleteCompletedTasks();
      setNotification({ severity: 'success', message: `${deletedCount} completed task(s) cleared` });
    });

  return (
    <div className="min-h-screen bg-white">
      <Header />
      <CategoryTabs value={category} onChange={setCategory} />

      <main className="mx-auto flex max-w-2xl flex-col gap-5 px-4 py-6">
        <AddTaskForm onAdd={handleAdd} />
        <TaskStats stats={stats} />
        <TaskToolbar
          search={searchText}
          onSearchChange={setSearchText}
          status={status}
          onStatusChange={setStatus}
          sort={sort}
          onSortChange={setSort}
        />

        {error ? (
          <Alert
            severity="error"
            action={
              <Button color="inherit" size="small" onClick={fetchTasks}>
                Retry
              </Button>
            }
          >
            {error}
          </Alert>
        ) : (
          <TaskList
            tasks={tasks}
            isLoading={isLoading}
            isFiltered={Boolean(search) || status !== 'all'}
            isDraggable={sort === 'custom' && !search}
            hasCompleted={tasks.some((task) => task.isCompleted)}
            onToggle={handleToggle}
            onEdit={setEditingTask}
            onDelete={handleDelete}
            onReorder={handleReorder}
            onClearCompleted={handleClearCompleted}
          />
        )}
      </main>

      <EditTaskDialog task={editingTask} onClose={() => setEditingTask(null)} onSave={handleSave} />

      <Snackbar
        open={Boolean(notification)}
        autoHideDuration={3000}
        onClose={() => setNotification(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        {notification && (
          <Alert severity={notification.severity} variant="filled" onClose={() => setNotification(null)}>
            {notification.message}
          </Alert>
        )}
      </Snackbar>
    </div>
  );
};

export default DashboardPage;
