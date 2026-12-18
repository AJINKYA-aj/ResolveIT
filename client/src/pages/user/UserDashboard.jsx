import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CheckCircle2, ClipboardList, FilePlus2, Loader, Search, Send } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import useAsync from '../../hooks/useAsync';
import * as svc from '../../services/complaintService';
import StatCard from '../../components/common/StatCard';
import ComplaintTable from '../../components/complaints/ComplaintTable';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorState from '../../components/common/ErrorState';
import EmptyState from '../../components/common/EmptyState';

export default function UserDashboard() {
  const { user } = useAuth(); const nav = useNavigate(); const [q, setQ] = useState('');
  const { data, loading, error, reload } = useAsync(svc.summary, []);
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><h1 className="text-2xl font-bold">Hello, {user.name.split(' ')[0]}</h1><p className="text-sm text-gray-500">Here is where your complaints stand.</p></div>
        <Link to="/app/complaints/new" className="btn-primary"><FilePlus2 size={16} />Submit complaint</Link>
      </div>
      {loading ? <LoadingSpinner /> : error ? <ErrorState message={error} onRetry={reload} /> : (<>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard label="Total complaints" value={data.summary.total} icon={ClipboardList} />
          <StatCard label="Submitted / in review" value={data.summary.submitted} icon={Send} tone="text-blue-600 bg-blue-50" />
          <StatCard label="In progress" value={data.summary.inProgress} icon={Loader} tone="text-amber-600 bg-amber-50" />
          <StatCard label="Resolved" value={data.summary.resolved} icon={CheckCircle2} tone="text-emerald-600 bg-emerald-50" />
        </div>
        <div className="card">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b p-4">
            <h2 className="font-semibold">Recently updated</h2>
            <form className="relative" onSubmit={(e) => { e.preventDefault(); nav(`/app/complaints?search=${encodeURIComponent(q)}`); }}>
              <Search size={16} className="absolute left-3 top-2.5 text-gray-400" /><input aria-label="Search complaints" className="input w-64 pl-9" placeholder="Search all complaints…" value={q} onChange={(e) => setQ(e.target.value)} />
            </form>
          </div>
          {data.recent.length ? <ComplaintTable items={data.recent} basePath="/app/complaints" /> : <EmptyState title="No complaints yet" message="When you submit a complaint it will show up here." action={<Link className="btn-primary" to="/app/complaints/new">Submit your first complaint</Link>} />}
          {data.recent.length > 0 && <div className="border-t p-3 text-right"><Link className="text-sm font-medium text-brand-600" to="/app/complaints">View all complaints →</Link></div>}
        </div>
      </>)}
    </div>
  );
}
