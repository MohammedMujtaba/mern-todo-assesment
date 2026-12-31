import api from './api';

export const getTasks = (params) => api.get('/tasks', { params }).then((res) => res.data);

export const getTaskStats = () => api.get('/tasks/stats').then((res) => res.data);

export const createTask = (data) => api.post('/tasks', data).then((res) => res.data);

export const updateTask = (id, data) => api.put(`/tasks/${id}`, data).then((res) => res.data);

export const toggleTaskStatus = (id) => api.patch(`/tasks/${id}/toggle`).then((res) => res.data);

export const deleteTask = (id) => api.delete(`/tasks/${id}`).then((res) => res.data);

export const deleteCompletedTasks = (category) =>
  api.delete('/tasks/completed', { params: { category } }).then((res) => res.data);

export const reorderTasks = (ids) => api.patch('/tasks/reorder', { ids }).then((res) => res.data);
