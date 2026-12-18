import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import Modal from '../common/Modal';
import * as admin from '../../services/adminService';
import * as complaints from '../../services/complaintService';
import { errMsg } from '../../services/api';
import { PRIORITIES, TRANSITIONS } from '../../utils/constants';

const TITLES = { status: 'Change status', priority: 'Change priority', assign: 'Assign complaint', comment: 'Add comment' };

/** One modal for all admin actions; used by the table rows and the details page. */
export default function ComplaintActionModal({ type, complaint, onClose, onDone }) {
  const nextStatuses = TRANSITIONS[complaint.status] || [];
  const [value, setValue] = useState(type === 'status' ? nextStatuses[0] || '' : type === 'priority' ? complaint.priority : '');
  const [text, setText] = useState('');
  const [visibility, setVisibility] = useState('public');
  const [staff, setStaff] = useState([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => { if (type === 'assign') admin.staff().then(setStaff).catch((e) => setError(errMsg(e))); }, [type]);

  const submit = async (e) => {
    e.preventDefault(); setError('');
    if (type === 'comment' && !text.trim()) return setError('Comment cannot be empty');
    if (type !== 'comment' && !value) return setError(type === 'status' ? 'No further status is available' : 'Please choose an option');
    setBusy(true);
    try {
      const remarks = text.trim() || undefined;
      if (type === 'status') await admin.setStatus(complaint._id, { status: value, remarks });
      if (type === 'priority') await admin.setPriority(complaint._id, { priority: value, remarks });
      if (type === 'assign') await admin.assign(complaint._id, { assignedTo: value, remarks });
      if (type === 'comment') await complaints.comment(complaint._id, { message: text.trim(), visibility });
      toast.success('Saved'); onDone(); onClose();
    } catch (err) { setError(errMsg(err)); } finally { setBusy(false); }
  };

  return (
    <Modal title={`${TITLES[type]} · ${complaint.complaintId}`} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        {type === 'status' && (
          <div>
            <label className="label" htmlFor="st">New status <span className="text-gray-400">(current: {complaint.status})</span></label>
            {nextStatuses.length ? <select id="st" className="input" value={value} onChange={(e) => setValue(e.target.value)}>{nextStatuses.map((s) => <option key={s}>{s}</option>)}</select>
              : <p className="text-sm text-gray-500">This complaint is at the end of the workflow.</p>}
            {complaint.status === 'Under Review' && !complaint.assignedTo && <p className="mt-1 text-xs text-amber-700">Assign it to someone first — “Assigned” requires an assignee.</p>}
          </div>
        )}
        {type === 'priority' && (
          <div><label className="label" htmlFor="pr">Priority</label>
            <select id="pr" className="input" value={value} onChange={(e) => setValue(e.target.value)}>{PRIORITIES.map((p) => <option key={p}>{p}</option>)}</select></div>
        )}
        {type === 'assign' && (
          <div><label className="label" htmlFor="as">Assign to</label>
            <select id="as" className="input" value={value} onChange={(e) => setValue(e.target.value)}><option value="">Select an administrator…</option>{staff.map((s) => <option key={s._id} value={s._id}>{s.name}</option>)}</select></div>
        )}
        {type === 'comment' && (
          <div><label className="label" htmlFor="vis">Visibility</label>
            <select id="vis" className="input" value={visibility} onChange={(e) => setVisibility(e.target.value)}><option value="public">Public (visible to the user)</option><option value="internal">Internal (admins only)</option></select></div>
        )}
        <div>
          <label className="label" htmlFor="tx">{type === 'comment' ? 'Comment' : 'Remarks (optional)'}</label>
          <textarea id="tx" className="input min-h-[90px]" maxLength={type === 'comment' ? 2000 : 500} value={text} onChange={(e) => setText(e.target.value)} />
        </div>
        {error && <p className="err" role="alert">{error}</p>}
        <div className="flex justify-end gap-2"><button type="button" className="btn-secondary" onClick={onClose}>Cancel</button><button className="btn-primary" disabled={busy}>{busy ? 'Saving…' : 'Save'}</button></div>
      </form>
    </Modal>
  );
}
