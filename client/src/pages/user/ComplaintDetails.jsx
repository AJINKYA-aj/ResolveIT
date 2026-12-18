import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ArrowLeft, FileText, Flag, Lock, MessageSquare, RefreshCcw, UserPlus } from 'lucide-react';
import useAsync from '../../hooks/useAsync';
import * as svc from '../../services/complaintService';
import { errMsg } from '../../services/api';
import { fileUrl, fmtDateTime } from '../../utils/format';
import StatusBadge from '../../components/common/StatusBadge';
import PriorityBadge from '../../components/common/PriorityBadge';
import ComplaintTimeline from '../../components/complaints/ComplaintTimeline';
import ComplaintActionModal from '../../components/admin/ComplaintActionModal';
import Modal from '../../components/common/Modal';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorState from '../../components/common/ErrorState';

export default function ComplaintDetails({ admin = false }) {
  const { id } = useParams();
  const { data, loading, error, reload } = useAsync(() => svc.get(id), [id]);
  const [modal, setModal] = useState(null); const [reopen, setReopen] = useState(false);
  const [msg, setMsg] = useState(''); const [vis, setVis] = useState('public'); const [busy, setBusy] = useState(false);
  const [reason, setReason] = useState(''); const [rErr, setRErr] = useState('');

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorState message={error} onRetry={reload} />;
  const { complaint: c, comments, history } = data;

  const send = async (e) => {
    e.preventDefault(); if (!msg.trim()) return;
    setBusy(true);
    try { await svc.comment(id, { message: msg.trim(), visibility: admin ? vis : 'public' }); setMsg(''); reload(); } catch (err) { toast.error(errMsg(err)); } finally { setBusy(false); }
  };
  const doReopen = async (e) => {
    e.preventDefault(); setRErr('');
    if (reason.trim().length < 5) return setRErr('Please give a reason (at least 5 characters)');
    try { await svc.reopen(id, reason.trim()); toast.success('Complaint reopened'); setReopen(false); setReason(''); reload(); } catch (err) { setRErr(errMsg(err)); }
  };
  const row = (k, v) => <div><dt className="text-xs uppercase tracking-wide text-gray-500">{k}</dt><dd className="mt-0.5 text-sm text-gray-900">{v || '—'}</dd></div>;
  return (
    <div className="space-y-6">
      <Link to={admin ? '/admin/complaints' : '/app/complaints'} className="inline-flex items-center gap-1 text-sm text-gray-600 hover:text-brand-600"><ArrowLeft size={16} />Back to complaints</Link>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div><p className="font-mono text-xs text-gray-500">{c.complaintId}</p><h1 className="text-2xl font-bold">{c.title}</h1><div className="mt-2 flex gap-2"><StatusBadge status={c.status} /><PriorityBadge priority={c.priority} /></div></div>
        <div className="flex flex-wrap gap-2">
          {admin && c.status !== 'Closed' && c.status !== 'Resolved' && <button className="btn-secondary" onClick={() => setModal('status')}><RefreshCcw size={16} />Change status</button>}
          {admin && c.status === 'Resolved' && <button className="btn-secondary" onClick={() => setModal('status')}><RefreshCcw size={16} />Close complaint</button>}
          {admin && <button className="btn-secondary" onClick={() => setModal('priority')}><Flag size={16} />Priority</button>}
          {admin && !['Resolved', 'Closed'].includes(c.status) && <button className="btn-secondary" onClick={() => setModal('assign')}><UserPlus size={16} />Assign</button>}
          {['Resolved', 'Closed'].includes(c.status) && <button className="btn-secondary" onClick={() => setReopen(true)}><RefreshCcw size={16} />Reopen</button>}
        </div>
      </div>
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <section className="card p-6"><h2 className="mb-2 font-semibold">Description</h2><p className="whitespace-pre-wrap text-sm text-gray-700">{c.description}</p>
            {c.attachments?.length > 0 && <div className="mt-5"><h3 className="mb-2 text-sm font-semibold">Attachments</h3><ul className="space-y-2">{c.attachments.map((a, i) => <li key={i}><a href={fileUrl(a.url)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-sm text-brand-600 hover:underline"><FileText size={16} />{a.filename}<span className="text-gray-400">({(a.size / 1024).toFixed(0)} KB)</span></a></li>)}</ul></div>}
          </section>
          <section className="card p-6">
            <h2 className="mb-4 flex items-center gap-2 font-semibold"><MessageSquare size={18} />Comments ({comments.length})</h2>
            {comments.length === 0 ? <p className="text-sm text-gray-500">No comments yet.</p> : <ul className="space-y-4">{comments.map((m) => (
              <li key={m._id} className={`rounded-lg p-3 ${m.visibility === 'internal' ? 'border border-dashed border-gray-300 bg-gray-50' : m.author?.role === 'admin' ? 'bg-brand-50' : 'bg-gray-50'}`}>
                <div className="flex items-center justify-between text-xs text-gray-500"><span className="font-medium text-gray-800">{m.author?.name}{m.author?.role === 'admin' && ' · Support'}{m.visibility === 'internal' && <span className="ml-2 inline-flex items-center gap-1 text-gray-600"><Lock size={12} />Internal</span>}</span><span>{fmtDateTime(m.createdAt)}</span></div>
                <p className="mt-1 whitespace-pre-wrap text-sm">{m.message}</p></li>))}</ul>}
            <form onSubmit={send} className="mt-5 space-y-2">
              <label className="label" htmlFor="cm">Add a comment</label>
              <textarea id="cm" className="input min-h-[80px]" maxLength={2000} value={msg} onChange={(e) => setMsg(e.target.value)} />
              <div className="flex items-center justify-between gap-2">
                {admin ? <select aria-label="Visibility" className="input w-auto" value={vis} onChange={(e) => setVis(e.target.value)}><option value="public">Public</option><option value="internal">Internal (admins only)</option></select> : <span />}
                <button className="btn-primary" disabled={busy || !msg.trim()}>{busy ? 'Posting…' : 'Post comment'}</button>
              </div>
            </form>
          </section>
        </div>
        <div className="space-y-6">
          <section className="card p-6"><h2 className="mb-4 font-semibold">Details</h2>
            <dl className="space-y-4">{row('Category', c.category?.name)}{row('Location', c.location)}{admin && row('Submitted by', c.submittedBy && `${c.submittedBy.name} (${c.submittedBy.email})`)}{row('Assigned to', c.assignedTo?.name || 'Not assigned yet')}{row('Submitted', fmtDateTime(c.createdAt))}{row('Last updated', fmtDateTime(c.updatedAt))}{c.resolvedAt && row('Resolved', fmtDateTime(c.resolvedAt))}</dl></section>
          <section className="card p-6"><h2 className="mb-4 font-semibold">Activity timeline</h2><ComplaintTimeline history={history} /></section>
        </div>
      </div>
      {modal && <ComplaintActionModal type={modal} complaint={c} onClose={() => setModal(null)} onDone={reload} />}
      {reopen && (
        <Modal title="Reopen complaint" onClose={() => setReopen(false)}>
          <form onSubmit={doReopen} className="space-y-3"><p className="text-sm text-gray-600">Tell us why this needs another look. The reason is saved to the complaint history.</p>
            <textarea aria-label="Reason" className="input min-h-[90px]" value={reason} onChange={(e) => setReason(e.target.value)} maxLength={500} />{rErr && <p className="err" role="alert">{rErr}</p>}
            <div className="flex justify-end gap-2"><button type="button" className="btn-secondary" onClick={() => setReopen(false)}>Cancel</button><button className="btn-primary">Reopen</button></div></form>
        </Modal>
      )}
    </div>
  );
}
