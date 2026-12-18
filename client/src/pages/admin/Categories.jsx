import { useState } from 'react';
import { Pencil, Plus } from 'lucide-react';
import toast from 'react-hot-toast';
import useAsync from '../../hooks/useAsync';
import * as admin from '../../services/adminService';
import { errMsg } from '../../services/api';
import Modal from '../../components/common/Modal';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorState from '../../components/common/ErrorState';
import EmptyState from '../../components/common/EmptyState';

function CategoryForm({ category, onClose, onDone }) {
  const [name, setName] = useState(category?.name || ''); const [description, setDescription] = useState(category?.description || '');
  const [err, setErr] = useState(''); const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault(); setErr('');
    if (name.trim().length < 2) return setErr('Name must be at least 2 characters');
    setBusy(true);
    try { const body = { name: name.trim(), description: description.trim() }; await (category ? admin.updateCategory(category._id, body) : admin.createCategory(body)); toast.success('Category saved'); onDone(); onClose(); }
    catch (e2) { setErr(errMsg(e2)); } finally { setBusy(false); }
  };
  return (
    <Modal title={category ? 'Edit category' : 'New category'} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <div><label className="label" htmlFor="cn">Name</label><input id="cn" className="input" value={name} maxLength={60} onChange={(e) => setName(e.target.value)} /></div>
        <div><label className="label" htmlFor="cd">Description</label><textarea id="cd" className="input" maxLength={200} value={description} onChange={(e) => setDescription(e.target.value)} /></div>
        {err && <p className="err" role="alert">{err}</p>}
        <div className="flex justify-end gap-2"><button type="button" className="btn-secondary" onClick={onClose}>Cancel</button><button className="btn-primary" disabled={busy}>{busy ? 'Saving…' : 'Save'}</button></div>
      </form>
    </Modal>
  );
}

export default function Categories() {
  const { data, loading, error, reload } = useAsync(admin.categories, []);
  const [modal, setModal] = useState(null);
  const toggle = async (c) => { try { await admin.setCategoryActive(c._id, !c.isActive); toast.success(c.isActive ? 'Category deactivated' : 'Category activated'); reload(); } catch (e) { toast.error(errMsg(e)); } };
  return (
    <div>
      <div className="mb-4 flex items-center justify-between"><div><h1 className="text-2xl font-bold">Categories</h1><p className="text-sm text-gray-500">Categories in use can't be deleted — deactivate them to hide them from new complaints.</p></div>
        <button className="btn-primary" onClick={() => setModal({})}><Plus size={16} />New category</button></div>
      <div className="card">
        {loading ? <LoadingSpinner /> : error ? <ErrorState message={error} onRetry={reload} /> : data.length === 0 ? <EmptyState title="No categories" message="Run the seed script or create one." /> : (
          <div className="overflow-x-auto"><table className="min-w-full divide-y text-sm">
            <thead className="bg-gray-50 text-left text-xs font-semibold uppercase tracking-wide text-gray-500"><tr><th className="px-4 py-3">Name</th><th className="px-4 py-3">Description</th><th className="px-4 py-3">Complaints</th><th className="px-4 py-3">Status</th><th className="px-4 py-3 text-right">Actions</th></tr></thead>
            <tbody className="divide-y">{data.map((c) => (
              <tr key={c._id}><td className="px-4 py-3 font-medium">{c.name}</td><td className="px-4 py-3 text-gray-600">{c.description || '—'}</td><td className="px-4 py-3">{c.complaintCount}</td>
                <td className="px-4 py-3"><span className={`rounded-full px-2 py-0.5 text-xs font-medium ${c.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-gray-100 text-gray-600'}`}>{c.isActive ? 'Active' : 'Inactive'}</span></td>
                <td className="whitespace-nowrap px-4 py-3 text-right"><button className="btn-secondary mr-2" onClick={() => setModal(c)}><Pencil size={14} />Edit</button><button className="btn-secondary" onClick={() => toggle(c)}>{c.isActive ? 'Deactivate' : 'Activate'}</button></td></tr>))}</tbody></table></div>)}
      </div>
      {modal && <CategoryForm category={modal._id ? modal : null} onClose={() => setModal(null)} onDone={reload} />}
    </div>
  );
}
