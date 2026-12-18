import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import useAsync from '../../hooks/useAsync';
import * as admin from '../../services/adminService';
import { errMsg } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { fmtDateTime } from '../../utils/format';
import ComplaintTable from '../../components/complaints/ComplaintTable';
import ConfirmationModal from '../../components/common/ConfirmationModal';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorState from '../../components/common/ErrorState';
import EmptyState from '../../components/common/EmptyState';

export default function UserDetail() {
  const { id } = useParams(); const { user: me } = useAuth();
  const { data, loading, error, reload } = useAsync(() => admin.user(id), [id]);
  const [confirm, setConfirm] = useState(null);
  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorState message={error} onRetry={reload} />;
  const { user: u, complaints } = data; const self = u._id === me._id;
  const run = (fn, ok) => async () => { try { await fn(); toast.success(ok); reload(); } catch (e) { toast.error(errMsg(e)); throw e; } };
  return (
    <div className="space-y-6">
      <Link to="/admin/users" className="text-sm text-gray-600 hover:text-brand-600">← Back to users</Link>
      <div className="card flex flex-wrap items-start justify-between gap-4 p-6">
        <div><h1 className="text-2xl font-bold">{u.name}</h1><p className="text-sm text-gray-600">{u.email}{u.phone && ` · ${u.phone}`}</p><p className="mt-1 text-xs text-gray-500">Joined {fmtDateTime(u.createdAt)} · <span className="capitalize">{u.role}</span> · {u.isActive ? 'Active' : 'Deactivated'}</p></div>
        {!self && <div className="flex gap-2">
          <button className="btn-secondary" onClick={() => setConfirm({ title: u.role === 'admin' ? 'Demote to user?' : 'Promote to administrator?', message: u.role === 'admin' ? `${u.name} will lose admin access.` : `${u.name} will get full administrator access.`, run: run(() => admin.setUserRole(u._id, u.role === 'admin' ? 'user' : 'admin'), 'Role updated') })}>{u.role === 'admin' ? 'Make user' : 'Make admin'}</button>
          <button className={u.isActive ? 'btn-danger' : 'btn-primary'} onClick={() => setConfirm({ title: u.isActive ? 'Deactivate user?' : 'Activate user?', danger: u.isActive, message: u.isActive ? 'They will no longer be able to log in.' : 'They will be able to log in again.', run: run(() => admin.setUserActive(u._id, !u.isActive), 'User updated') })}>{u.isActive ? 'Deactivate' : 'Activate'}</button></div>}
      </div>
      <div className="card"><h2 className="border-b p-4 font-semibold">Complaint history ({complaints.length})</h2>
        {complaints.length ? <ComplaintTable items={complaints} basePath="/admin/complaints" /> : <EmptyState title="No complaints from this user" />}</div>
      {confirm && <ConfirmationModal {...confirm} confirmLabel="Confirm" onClose={() => setConfirm(null)} onConfirm={confirm.run} />}
    </div>
  );
}
