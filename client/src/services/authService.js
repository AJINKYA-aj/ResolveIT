import api from './api';
export const register = (d) => api.post('/auth/register', d).then((r) => r.data.data.user);
export const login = (d) => api.post('/auth/login', d).then((r) => r.data.data.user);
export const logout = () => api.post('/auth/logout');
export const me = () => api.get('/auth/me').then((r) => r.data.data.user);
export const updateProfile = (d) => api.patch('/users/me', d).then((r) => r.data.data.user);
export const changePassword = (d) => api.patch('/users/me/password', d);
