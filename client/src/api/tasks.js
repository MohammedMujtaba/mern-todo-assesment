import api from './client';

export const fetchTasks = (params) => api.get('/tasks', { params }).then((r) => r.data);
export const fetchTask = (id) => api.get(`/tasks/${id}`).then((r) => r.data);
export const fetchStats = () => api.get('/tasks/stats').then((r) => r.data);

export const createTask = (data) => api.post('/tasks', data).then((r) => r.data);
export const updateTask = (id, data) => api.put(`/tasks/${id}`, data).then((r) => r.data);
export const toggleTask = (id) => api.patch(`/tasks/${id}/toggle`).then((r) => r.data);
export const deleteTask = (id) => api.delete(`/tasks/${id}`).then((r) => r.data);
export const clearCompleted = () => api.delete('/tasks/completed').then((r) => r.data);
export const reorderTasks = (ids) => api.patch('/tasks/reorder', { ids }).then((r) => r.data);
