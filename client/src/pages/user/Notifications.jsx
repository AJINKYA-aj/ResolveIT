import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import useAsync from '../../hooks/useAsync';
import * as svc from '../../services/notificationService';
import { useAuth } from '../../context/AuthContext';
import { errMsg } from '../../services/api';
import { fmtDateTime } from '../../utils/format';
import Pagination from '../../components/common/Pagination';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorState from '../../components/common/ErrorState';
import EmptyState from '../../components/common/EmptyState';

export default function Notifications() {
  const { user } = useAuth(); const nav = useNavigate(); const base = user.role === 'admin' ? '/admin' : '/app';
  const [page, setPage] = useState(1); const [unread, setUnread] = useState(false);
  const { data, loading, error, reload } = useAsync(() => svc.list({ page, limit: 15, unread: unread || undefined }), [page, unread]);
  const open = async (n) => { try { if (!n.isRead) await svc.markRead(n._id); } catch { /* non-blocking */ } if (n.complaint) nav(`${base}/complaints/${n.complaint._id}`); else reload(); };
  const all = async () => { try { await svc.markAllRead(); toast.success('All notifications marked as read'); reload(); } catch (e) { toast.error(errMsg(e)); } };
  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Notifications</h1>
        <div className="flex items-center gap-2"><label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={unread} onChange={(e) => { setUnread(e.target.checked); setPage(1); }} />Unread only</label>
          <button className="btn-secondary" onClick={all} disabled={!data?.unreadCount}><CheckCheck size={16} />Mark all as read</button></div>
      </div>
      <div className="card">
        {loading ? <LoadingSpinner /> : error ? <ErrorState message={error} onRetry={reload} /> : data.items.length === 0 ? <EmptyState title="No notifications" message="Updates about your complaints will appear here." /> : (<>
          <ul className="divide-y">{data.items.map((n) => (
            <li key={n._id}><button onClick={() => open(n)} className={`flex w-full items-start gap-3 px-5 py-4 text-left hover:bg-gray-50 ${n.isRead ? '' : 'bg-brand-50/60'}`}>
              <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${n.isRead ? 'bg-transparent' : 'bg-brand-600'}`} aria-label={n.isRead ? 'Read' : 'Unread'} />
              <span><span className="block text-sm font-medium">{n.title}</span><span className="block text-sm text-gray-600">{n.message}</span><span className="mt-1 block text-xs text-gray-400">{fmtDateTime(n.createdAt)}</span></span></button></li>))}</ul>
          <Pagination pagination={data.pagination} onPage={setPage} />
        </>)}
      </div>
    </div>
  );
}
