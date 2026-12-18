import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import { FileText, Trash2, Upload } from 'lucide-react';
import useAsync from '../../hooks/useAsync';
import * as svc from '../../services/complaintService';
import { errMsg } from '../../services/api';
import { PRIORITIES } from '../../utils/constants';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const MAX = 5 * 1024 * 1024; const TYPES = ['image/jpeg', 'image/png', 'application/pdf'];
const schema = z.object({
  title: z.string().trim().min(5, 'Title must be at least 5 characters').max(150, 'Title is too long'),
  category: z.string().min(1, 'Please choose a category'),
  description: z.string().trim().min(10, 'Please describe the issue (at least 10 characters)').max(5000),
  priority: z.enum(PRIORITIES),
  location: z.string().trim().max(200).optional(),
});

export default function SubmitComplaint() {
  const nav = useNavigate(); const input = useRef(null);
  const [files, setFiles] = useState([]); const [fileError, setFileError] = useState(''); const [error, setError] = useState('');
  const { data: categories, loading } = useAsync(svc.categories, []);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(schema), defaultValues: { priority: 'Medium' } });

  const addFiles = (list) => {
    const next = [...files]; let msg = '';
    for (const f of list) {
      if (!TYPES.includes(f.type)) msg = `"${f.name}" is not allowed. Use JPG, PNG or PDF.`;
      else if (f.size > MAX) msg = `"${f.name}" exceeds 5 MB.`;
      else if (next.length >= 5) msg = 'You can attach up to 5 files.';
      else next.push(f);
    }
    setFileError(msg); setFiles(next); if (input.current) input.current.value = '';
  };
  const onSubmit = async (d) => {
    setError('');
    const fd = new FormData();
    Object.entries(d).forEach(([k, v]) => v !== undefined && fd.append(k, v));
    files.forEach((f) => fd.append('attachments', f));
    try { const c = await svc.create(fd); toast.success(`Complaint ${c.complaintId} submitted`); nav(`/app/complaints/${c._id}`); } catch (e) { setError(errMsg(e)); }
  };
  if (loading) return <LoadingSpinner />;
  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-2xl font-bold">Submit a complaint</h1><p className="mb-6 text-sm text-gray-500">The more detail you give, the faster we can help.</p>
      <form onSubmit={handleSubmit(onSubmit)} className="card space-y-5 p-6" noValidate>
        <div><label className="label" htmlFor="title">Title</label><input id="title" className="input" {...register('title')} />{errors.title && <p className="err">{errors.title.message}</p>}</div>
        <div className="grid gap-5 sm:grid-cols-2">
          <div><label className="label" htmlFor="category">Category</label><select id="category" className="input" defaultValue="" {...register('category')}><option value="" disabled>Select a category…</option>{categories?.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}</select>{errors.category && <p className="err">{errors.category.message}</p>}</div>
          <div><label className="label" htmlFor="priority">Priority</label><select id="priority" className="input" {...register('priority')}>{PRIORITIES.map((p) => <option key={p}>{p}</option>)}</select></div>
        </div>
        <div><label className="label" htmlFor="description">Description</label><textarea id="description" rows={6} className="input" {...register('description')} />{errors.description && <p className="err">{errors.description.message}</p>}</div>
        <div><label className="label" htmlFor="location">Location <span className="text-gray-400">(optional)</span></label><input id="location" className="input" placeholder="e.g. Block B, 2nd floor" {...register('location')} /></div>
        <div>
          <label className="label" htmlFor="files">Attachments <span className="text-gray-400">(JPG, PNG or PDF · max 5 MB each · up to 5)</span></label>
          <input ref={input} id="files" type="file" multiple accept=".jpg,.jpeg,.png,.pdf" className="hidden" onChange={(e) => addFiles([...e.target.files])} />
          <button type="button" className="btn-secondary" onClick={() => input.current.click()}><Upload size={16} />Choose files</button>
          {fileError && <p className="err" role="alert">{fileError}</p>}
          <ul className="mt-3 space-y-2">{files.map((f, i) => <li key={i} className="flex items-center justify-between rounded-lg border px-3 py-2 text-sm"><span className="flex items-center gap-2 truncate"><FileText size={16} className="text-gray-400" />{f.name} <span className="text-gray-400">({(f.size / 1024).toFixed(0)} KB)</span></span><button type="button" onClick={() => setFiles(files.filter((_, j) => j !== i))} aria-label={`Remove ${f.name}`} className="text-gray-400 hover:text-red-600"><Trash2 size={16} /></button></li>)}</ul>
        </div>
        {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700" role="alert">{error}</p>}
        <div className="flex justify-end gap-2"><button type="button" className="btn-secondary" onClick={() => nav(-1)}>Cancel</button><button className="btn-primary" disabled={isSubmitting}>{isSubmitting ? 'Submitting…' : 'Submit complaint'}</button></div>
      </form>
    </div>
  );
}
