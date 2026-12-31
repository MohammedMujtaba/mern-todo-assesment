import { useCallback, useEffect, useState } from 'react';
import * as taskService from '../services/taskService';
import { getErrorMessage } from '../services/api';

const useTasks = ({ category, status, search, sort }) => {
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchTasks = useCallback(async () => {
    try {
      const [taskList, taskStats] = await Promise.all([
        taskService.getTasks({ category, status, search, sort }),
        taskService.getTaskStats(),
      ]);
      setTasks(taskList);
      setStats(taskStats);
      setError('');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  }, [category, status, search, sort]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const withRefetch =
    (request) =>
    async (...args) => {
      const result = await request(...args);
      await fetchTasks();
      return result;
    };

  const reorderTasks = async (reorderedTasks) => {
    setTasks(reorderedTasks);
    try {
      await taskService.reorderTasks(reorderedTasks.map((task) => task._id));
    } catch (err) {
      await fetchTasks();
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
    toggleTaskStatus: withRefetch(taskService.toggleTaskStatus),
    deleteTask: withRefetch(taskService.deleteTask),
    deleteCompletedTasks: withRefetch(taskService.deleteCompletedTasks),
    reorderTasks,
  };
};

export default useTasks;
