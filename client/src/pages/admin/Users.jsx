import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';
import toast from 'react-hot-toast';
import useAsync from '../../hooks/useAsync';
import useDebounce from '../../hooks/useDebounce';
import * as admin from '../../services/adminService';
import { errMsg } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { fmtDate } from '../../utils/format';
import Pagination from '../../components/common/Pagination';
import ConfirmationModal from '../../components/common/ConfirmationModal';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorState from '../../components/common/ErrorState';
import EmptyState from '../../components/common/EmptyState';

export default function Users() {
  const { user: me } = useAuth();
  const [f, setF] = useState({ page: 1 }); const [confirm, setConfirm] = useState(null);
  const search = useDebounce(f.search || '');
  const q = { ...f, search, limit: 10 };
  const { data, loading, error, reload } = useAsync(() => admin.users(q), [JSON.stringify(q)]);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value, page: 1 });
  const toggle = (u) => setConfirm({
    title: u.isActive ? 'Deactivate user?' : 'Activate user?', danger: u.isActive, confirmLabel: u.isActive ? 'Deactivate' : 'Activate',
    message: u.isActive ? `${u.name} will no longer be able to log in.` : `${u.name} will be able to log in again.`,
    run: async () => { try { await admin.setUserActive(u._id, !u.isActive); toast.success('User updated'); reload(); } catch (e) { toast.error(errMsg(e)); throw e; } },
  });
  return (
    <div>
      <h1 className="mb-4 text-2xl font-bold">Users</h1>
      <div className="card mb-4 grid gap-3 p-4 sm:grid-cols-3">
        <div className="relative"><Search size={16} className="absolute left-3 top-2.5 text-gray-400" /><input aria-label="Search users" className="input pl-9" placeholder="Search name or email…" value={f.search || ''} onChange={set('search')} /></div>
        <select aria-label="Role" className="input" value={f.role || ''} onChange={set('role')}><option value="">All roles</option><option value="user">Users</option><option value="admin">Administrators</option></select>
        <select aria-label="Account status" className="input" value={f.isActive || ''} onChange={set('isActive')}><option value="">Any status</option><option value="true">Active</option><option value="false">Deactivated</option></select>
      </div>
      <div className="card">
        {loading ? <LoadingSpinner /> : error ? <ErrorState message={error} onRetry={reload} /> : data.items.length === 0 ? <EmptyState title="No users match" /> : (<>
          <div className="overflow-x-auto"><table className="min-w-full divide-y text-sm">
            <thead className="bg-gray-50 text-left text-xs font-semibold uppercase tracking-wide text-gray-500"><tr><th className="px-4 py-3">Name</th><th className="px-4 py-3">Email</th><th className="px-4 py-3">Role</th><th className="px-4 py-3">Complaints</th><th className="px-4 py-3">Joined</th><th className="px-4 py-3">Status</th><th className="px-4 py-3 text-right">Actions</th></tr></thead>
            <tbody className="divide-y">{data.items.map((u) => (
              <tr key={u._id} className="hover:bg-gray-50">
                <td className="px-4 py-3 font-medium"><Link className="text-brand-600 hover:underline" to={`/admin/users/${u._id}`}>{u.name}</Link></td><td className="px-4 py-3">{u.email}</td>
                <td className="px-4 py-3 capitalize">{u.role}</td><td className="px-4 py-3">{u.complaintCount}</td><td className="px-4 py-3">{fmtDate(u.createdAt)}</td>
                <td className="px-4 py-3"><span className={`rounded-full px-2 py-0.5 text-xs font-medium ${u.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>{u.isActive ? 'Active' : 'Deactivated'}</span></td>
                <td className="px-4 py-3 text-right">{u._id !== me._id ? <button className="btn-secondary" onClick={() => toggle(u)}>{u.isActive ? 'Deactivate' : 'Activate'}</button> : <span className="text-xs text-gray-400">You</span>}</td>
              </tr>))}</tbody></table></div>
          <Pagination pagination={data.pagination} onPage={(page) => setF({ ...f, page })} />
        </>)}
      </div>
      {confirm && <ConfirmationModal title={confirm.title} message={confirm.message} danger={confirm.danger} confirmLabel={confirm.confirmLabel} onClose={() => setConfirm(null)} onConfirm={confirm.run} />}
    </div>
  );
}
