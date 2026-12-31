import api from './api';

export const register = (data) => api.post('/auth/register', data).then((res) => res.data.user);

export const login = (data) => api.post('/auth/login', data).then((res) => res.data.user);

export const logout = () => api.post('/auth/logout');

export const getCurrentUser = () => api.get('/auth/me').then((res) => res.data.user);
