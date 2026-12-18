import axios from 'axios';
export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
export const API_ORIGIN = API_URL.replace(/\/api\/?$/, '');

const api = axios.create({ baseURL: API_URL, withCredentials: true, headers: { 'X-Requested-With': 'XMLHttpRequest' } });
api.interceptors.response.use((r) => r, (err) => {
  // A 401 on any non-auth call means the session expired: tell AuthContext to log out.
  if (err.response?.status === 401 && !err.config?.url?.startsWith('/auth/')) window.dispatchEvent(new Event('auth:expired'));
  return Promise.reject(err);
});
export const errMsg = (e) => e.response?.data?.message || (e.request ? 'Network error. Check your connection and try again.' : e.message || 'Something went wrong');
export default api;
