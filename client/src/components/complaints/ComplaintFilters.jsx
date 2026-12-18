import { Search, X } from 'lucide-react';
import { PRIORITIES, STATUSES } from '../../utils/constants';

export default function ComplaintFilters({ filters, onChange, categories = [], staff, hideStatus = false }) {
  const set = (k) => (e) => onChange({ ...filters, [k]: e.target.value, page: 1 });
  const active = ['status', 'category', 'priority', 'from', 'to', 'assignedTo', 'search'].some((k) => filters[k]);
  return (
    <div className="card mb-4 p-4">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="relative sm:col-span-2">
          <Search size={16} className="absolute left-3 top-2.5 text-gray-400" />
          <input aria-label="Search complaints" className="input pl-9" placeholder={staff ? 'Search ID, title, location, user…' : 'Search by ID, title or location…'} value={filters.search || ''} onChange={set('search')} />
        </div>
        {!hideStatus && (
          <select aria-label="Filter by status" className="input" value={filters.status || ''} onChange={set('status')}>
            <option value="">All statuses</option>{STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
        )}
        <select aria-label="Filter by category" className="input" value={filters.category || ''} onChange={set('category')}>
          <option value="">All categories</option>{categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
        </select>
        <select aria-label="Filter by priority" className="input" value={filters.priority || ''} onChange={set('priority')}>
          <option value="">All priorities</option>{PRIORITIES.map((p) => <option key={p}>{p}</option>)}
        </select>
        {staff && (
          <select aria-label="Filter by assignee" className="input" value={filters.assignedTo || ''} onChange={set('assignedTo')}>
            <option value="">Any assignee</option><option value="unassigned">Unassigned</option>{staff.map((s) => <option key={s._id} value={s._id}>{s.name}</option>)}
          </select>
        )}
        <input aria-label="From date" type="date" className="input" value={filters.from || ''} onChange={set('from')} />
        <input aria-label="To date" type="date" className="input" value={filters.to || ''} onChange={set('to')} />
        <select aria-label="Sort" className="input" value={`${filters.sortBy || 'createdAt'}:${filters.order || 'desc'}`}
          onChange={(e) => { const [sortBy, order] = e.target.value.split(':'); onChange({ ...filters, sortBy, order, page: 1 }); }}>
          <option value="createdAt:desc">Newest first</option><option value="createdAt:asc">Oldest first</option>
          <option value="updatedAt:desc">Recently updated</option><option value="priorityRank:desc">Priority: high → low</option><option value="priorityRank:asc">Priority: low → high</option>
        </select>
        {active && <button className="btn-secondary" onClick={() => onChange({ page: 1 })}><X size={14} /> Clear filters</button>}
      </div>
    </div>
  );
}
