import { useCallback, useEffect, useRef, useState } from 'react';
import * as taskService from '../services/taskService';
import { getErrorMessage } from '../services/api';

const useTasks = ({ category, status, search, sort }) => {
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const pendingToggles = useRef(new Set());
  const latestRequestId = useRef(0);
  const latestFetchTasks = useRef(null);

  const fetchTasks = useCallback(async () => {
    const requestId = ++latestRequestId.current;
    try {
      const [taskList, taskStats] = await Promise.all([
        taskService.getTasks({ category, status, search, sort }),
        taskService.getTaskStats(),
      ]);
      if (requestId !== latestRequestId.current) return;
      setTasks(taskList);
      setStats(taskStats);
      setError('');
    } catch (err) {
      if (requestId === latestRequestId.current) setError(getErrorMessage(err));
    } finally {
      if (requestId === latestRequestId.current) setIsLoading(false);
    }
  }, [category, status, search, sort]);

  useEffect(() => {
    latestFetchTasks.current = fetchTasks;
    fetchTasks();
  }, [fetchTasks]);

  const refetchTasks = () => latestFetchTasks.current();

  const ignoreRunningFetches = () => {
    latestRequestId.current += 1;
  };

  const withRefetch =
    (request) =>
    async (...args) => {
      const result = await request(...args);
      await refetchTasks();
      return result;
    };

  const toggleTaskStatus = async (id) => {
    ignoreRunningFetches();
    setTasks((currentTasks) =>
      currentTasks.map((task) =>
        task._id === id ? { ...task, isCompleted: !task.isCompleted } : task
      )
    );
    const request = taskService.toggleTaskStatus(id);
    pendingToggles.current.add(request);
    try {
      await request;
    } finally {
      pendingToggles.current.delete(request);
      if (pendingToggles.current.size === 0) await refetchTasks();
    }
  };

  const deleteCompletedTasks = withRefetch(async () => {
    await Promise.allSettled([...pendingToggles.current]);
    return taskService.deleteCompletedTasks(category);
  });

  const reorderTasks = async (reorderedTasks) => {
    ignoreRunningFetches();
    setTasks(reorderedTasks);
    try {
      await taskService.reorderTasks(reorderedTasks.map((task) => task._id));
    } catch (err) {
      await refetchTasks();
      throw err;
    }
  };

  return {
    tasks,
    stats,
    isLoading,
    error,
    fetchTasks,
    createTask: withRefetch(taskService.createTask),
    updateTask: withRefetch(taskService.updateTask),
    toggleTaskStatus,
    deleteTask: withRefetch(taskService.deleteTask),
    deleteCompletedTasks,
    reorderTasks,
  };
};

export default useTasks;
