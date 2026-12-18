import { Link } from 'react-router-dom';
import { Eye, Flag, MessageSquare, RefreshCcw, UserPlus } from 'lucide-react';
import StatusBadge from '../common/StatusBadge';
import PriorityBadge from '../common/PriorityBadge';
import { fmtDate } from '../../utils/format';

export default function ComplaintTable({ items, admin = false, basePath, onAction }) {
  const Icon = ({ i: I, label, type, c }) => (
    <button className="rounded p-1.5 text-gray-500 hover:bg-gray-100 hover:text-brand-600" title={label} aria-label={`${label} for ${c.complaintId}`} onClick={() => onAction(type, c)}><I size={16} /></button>
  );
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200 text-sm">
        <thead className="bg-gray-50 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
          <tr>
            <th className="px-4 py-3">ID</th>{admin && <th className="px-4 py-3">User</th>}<th className="px-4 py-3">Title</th>
            <th className="px-4 py-3">Category</th><th className="px-4 py-3">Priority</th><th className="px-4 py-3">Status</th>
            {admin && <th className="px-4 py-3">Assigned</th>}<th className="px-4 py-3">Submitted</th>{!admin && <th className="px-4 py-3">Updated</th>}
            <th className="px-4 py-3 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100 bg-white">
          {items.map((c) => (
            <tr key={c._id} className="hover:bg-gray-50">
              <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-gray-600">{c.complaintId}</td>
              {admin && <td className="px-4 py-3">{c.submittedBy?.name || '—'}</td>}
              <td className="max-w-xs truncate px-4 py-3 font-medium text-gray-900" title={c.title}>{c.title}</td>
              <td className="px-4 py-3">{c.category?.name || '—'}</td>
              <td className="px-4 py-3"><PriorityBadge priority={c.priority} /></td>
              <td className="px-4 py-3"><StatusBadge status={c.status} /></td>
              {admin && <td className="px-4 py-3">{c.assignedTo?.name || <span className="text-gray-400">Unassigned</span>}</td>}
              <td className="whitespace-nowrap px-4 py-3">{fmtDate(c.createdAt)}</td>
              {!admin && <td className="whitespace-nowrap px-4 py-3">{fmtDate(c.updatedAt)}</td>}
              <td className="whitespace-nowrap px-4 py-3 text-right">
                <Link to={`${basePath}/${c._id}`} className="inline-flex rounded p-1.5 text-gray-500 hover:bg-gray-100 hover:text-brand-600" title="View details" aria-label={`View details for ${c.complaintId}`}><Eye size={16} /></Link>
                {admin && !['Closed'].includes(c.status) && (<>
                  {c.status !== 'Resolved' && <Icon i={RefreshCcw} label="Change status" type="status" c={c} />}
                  <Icon i={Flag} label="Change priority" type="priority" c={c} />
                  {!['Resolved'].includes(c.status) && <Icon i={UserPlus} label="Assign" type="assign" c={c} />}
                  <Icon i={MessageSquare} label="Add comment" type="comment" c={c} />
                </>)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
