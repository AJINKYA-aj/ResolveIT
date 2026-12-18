import { useEffect, useRef, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Download, FilePlus2 } from 'lucide-react';
import toast from 'react-hot-toast';
import useAsync from '../../hooks/useAsync';
import useDebounce from '../../hooks/useDebounce';
import * as svc from '../../services/complaintService';
import * as adminSvc from '../../services/adminService';
import { errMsg } from '../../services/api';
import ComplaintFilters from '../../components/complaints/ComplaintFilters';
import ComplaintTable from '../../components/complaints/ComplaintTable';
import ComplaintActionModal from '../../components/admin/ComplaintActionModal';
import Pagination from '../../components/common/Pagination';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorState from '../../components/common/ErrorState';
import EmptyState from '../../components/common/EmptyState';

/** Shared list page: "My Complaints" for users, and all admin complaint views (fixed = preset filter). */
export default function ComplaintList({ admin = false, title = 'My Complaints', fixed = {} }) {
  const [params] = useSearchParams();
  const [filters, setFilters] = useState({ page: 1, search: params.get('search') || '' });
  const [modal, setModal] = useState(null);
  const debounced = useDebounce(filters.search);
  const query = { ...filters, search: debounced, limit: 10, ...fixed };
  const key = JSON.stringify(query);
  const { data: cats } = useAsync(svc.categories, []);
  const { data: staff } = useAsync(() => (admin ? adminSvc.staff() : Promise.resolve(null)), [admin]);
  const { data, loading, error, reload } = useAsync(() => (admin ? adminSvc.complaints(query) : svc.mine(query)), [key, admin]);
  // Reset filters when switching between preset views (e.g. Pending -> Resolved), but not on first mount.
  const presetKey = JSON.stringify(fixed); const prevPreset = useRef(presetKey);
  useEffect(() => { if (prevPreset.current !== presetKey) { prevPreset.current = presetKey; setFilters({ page: 1 }); } }, [presetKey]);

  const exportCsv = async () => {
    try {
      const blob = await adminSvc.exportCsv({ ...query, page: undefined, limit: undefined });
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'complaints.csv'; a.click(); URL.revokeObjectURL(a.href);
    } catch (e) { toast.error(errMsg(e)); }
  };
  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">{title}</h1>
        {admin ? <button className="btn-secondary" onClick={exportCsv}><Download size={16} />Export CSV</button> : <Link to="/app/complaints/new" className="btn-primary"><FilePlus2 size={16} />Submit complaint</Link>}
      </div>
      <ComplaintFilters filters={filters} onChange={setFilters} categories={cats || []} staff={admin ? staff || [] : undefined} hideStatus={Boolean(fixed.statusGroup)} />
      <div className="card">
        {loading ? <LoadingSpinner /> : error ? <ErrorState message={error} onRetry={reload} /> : data.items.length === 0 ? (
          <EmptyState title="No complaints found" message={Object.keys(filters).length > 1 ? 'Try changing or clearing your filters.' : admin ? 'Nothing has been submitted here yet.' : 'You have not submitted any complaints yet.'} />
        ) : (<>
          <ComplaintTable items={data.items} admin={admin} basePath={admin ? '/admin/complaints' : '/app/complaints'} onAction={(type, c) => setModal({ type, c })} />
          <Pagination pagination={data.pagination} onPage={(page) => setFilters({ ...filters, page })} />
        </>)}
      </div>
      {modal && <ComplaintActionModal type={modal.type} complaint={modal.c} onClose={() => setModal(null)} onDone={reload} />}
    </div>
  );
}
