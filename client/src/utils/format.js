import { API_ORIGIN } from '../services/api';
export const fmtDate = (d) => (d ? new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—');
export const fmtDateTime = (d) => (d ? new Date(d).toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—');
export const fileUrl = (u) => (u && u.startsWith('/') ? `${API_ORIGIN}${u}` : u);
export const fmtHours = (h) => (h == null ? '—' : h >= 48 ? `${(h / 24).toFixed(1)} days` : `${h} hrs`);
