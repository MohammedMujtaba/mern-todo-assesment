import { useCallback, useEffect, useState } from 'react';
import * as tasksApi from '../api/tasks';
import { getErrorMessage } from '../api/client';

const REMOVE_ANIMATION_MS = 300;

// checks if a task still belongs in the list after it was changed
function matchesFilters(task, filters) {
  if (filters.category !== 'All' && task.category !== filters.category) return false;
  if (filters.status === 'completed' && !task.completed) return false;
  if (filters.status === 'pending' && task.completed) return false;
  return true;
}

export default function useTasks(filters) {
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [removing, setRemoving] = useState([]);

  const { category, status, search, sort } = filters;

  const loadStats = useCallback(() => {
    tasksApi.fetchStats().then(setStats).catch(() => {});
  }, []);

  const loadTasks = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await tasksApi.fetchTasks({ category, status, search, sort });
      setTasks(data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [category, status, search, sort]);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  const replaceTask = (updated) => {
    setTasks((prev) =>
      matchesFilters(updated, filters)
        ? prev.map((t) => (t._id === updated._id ? updated : t))
        : prev.filter((t) => t._id !== updated._id)
    );
    loadStats();
  };

  // plays the fade out animation first, then drops the items from state
  const animateOut = (ids) => {
    setRemoving((prev) => [...prev, ...ids]);
    setTimeout(() => {
      setTasks((prev) => prev.filter((t) => !ids.includes(t._id)));
      setRemoving((prev) => prev.filter((id) => !ids.includes(id)));
    }, REMOVE_ANIMATION_MS);
  };

  const addTask = async (data) => {
    const task = await tasksApi.createTask(data);
    // easier to just reload so the new task lands in the right spot for the current sort
    if (matchesFilters(task, filters)) await loadTasks();
    loadStats();
    return task;
  };

  const editTask = async (id, data) => {
    const task = await tasksApi.updateTask(id, data);
    replaceTask(task);
  };

  const toggle = async (id) => {
    const task = await tasksApi.toggleTask(id);
    replaceTask(task);
  };

  const remove = async (id) => {
    await tasksApi.deleteTask(id);
    animateOut([id]);
    loadStats();
  };

  const clearCompleted = async () => {
    const res = await tasksApi.clearCompleted();
    animateOut(tasks.filter((t) => t.completed).map((t) => t._id));
    loadStats();
    return res.deleted;
  };

  const reorder = async (newList) => {
    const old = tasks;
    setTasks(newList);
    try {
      await tasksApi.reorderTasks(newList.map((t) => t._id));
    } catch (err) {
      setTasks(old);
      throw err;
    }
  };

  return {
    tasks,
    stats,
    loading,
    error,
    removing,
    reload: loadTasks,
    addTask,
    editTask,
    toggle,
    remove,
    clearCompleted,
    reorder,
  };
}
