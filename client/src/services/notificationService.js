import api from './api';
export const list = (params) => api.get('/notifications', { params }).then((r) => r.data.data);
export const markRead = (id) => api.patch(`/notifications/${id}/read`);
export const markAllRead = () => api.patch('/notifications/read-all');
