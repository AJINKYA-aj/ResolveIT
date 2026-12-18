export const STATUSES = ['Submitted', 'Under Review', 'Assigned', 'In Progress', 'Resolved', 'Closed'];
export const PRIORITIES = ['Low', 'Medium', 'High', 'Critical'];
export const TRANSITIONS = { Submitted: ['Under Review'], 'Under Review': ['Assigned'], Assigned: ['In Progress'], 'In Progress': ['Resolved'], Resolved: ['Closed'], Closed: [] };
export const STATUS_STYLES = {
  Submitted: 'bg-gray-100 text-gray-700 ring-gray-300',
  'Under Review': 'bg-blue-50 text-blue-700 ring-blue-200',
  Assigned: 'bg-violet-50 text-violet-700 ring-violet-200',
  'In Progress': 'bg-amber-50 text-amber-800 ring-amber-200',
  Resolved: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  Closed: 'bg-slate-200 text-slate-700 ring-slate-300',
};
export const PRIORITY_STYLES = {
  Low: { cls: 'bg-sky-50 text-sky-700 ring-sky-200', dot: 'bg-sky-500' },
  Medium: { cls: 'bg-yellow-50 text-yellow-800 ring-yellow-200', dot: 'bg-yellow-500' },
  High: { cls: 'bg-orange-50 text-orange-700 ring-orange-200', dot: 'bg-orange-500' },
  Critical: { cls: 'bg-red-50 text-red-700 ring-red-200', dot: 'bg-red-600' },
};
export const CHART_COLORS = ['#4f46e5', '#0ea5e9', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#14b8a6', '#64748b'];
