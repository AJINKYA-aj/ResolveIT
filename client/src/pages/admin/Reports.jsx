import { useState } from 'react';
import { Download } from 'lucide-react';
import toast from 'react-hot-toast';
import useAsync from '../../hooks/useAsync';
import * as admin from '../../services/adminService';
import { errMsg } from '../../services/api';
import { PRIORITIES, STATUSES } from '../../utils/constants';
import { fmtHours } from '../../utils/format';
import AnalyticsCharts from '../../components/admin/AnalyticsCharts';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorState from '../../components/common/ErrorState';

export default function Reports() {
  const { data, loading, error, reload } = useAsync(admin.overview, []);
  const [f, setF] = useState({}); const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const exportCsv = async () => {
    setBusy(true);
    try { const blob = await admin.exportCsv(f); const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `complaints-${new Date().toISOString().slice(0, 10)}.csv`; a.click(); URL.revokeObjectURL(a.href); toast.success('Report downloaded'); }
    catch (e) { toast.error(errMsg(e)); } finally { setBusy(false); }
  };
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Reports & Analytics</h1>
      <div className="card p-5">
        <h2 className="mb-3 font-semibold">Export complaints (CSV)</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <select aria-label="Status" className="input" value={f.status || ''} onChange={set('status')}><option value="">All statuses</option>{STATUSES.map((s) => <option key={s}>{s}</option>)}</select>
          <select aria-label="Priority" className="input" value={f.priority || ''} onChange={set('priority')}><option value="">All priorities</option>{PRIORITIES.map((s) => <option key={s}>{s}</option>)}</select>
          <input aria-label="From" type="date" className="input" value={f.from || ''} onChange={set('from')} />
          <input aria-label="To" type="date" className="input" value={f.to || ''} onChange={set('to')} />
          <button className="btn-primary" onClick={exportCsv} disabled={busy}><Download size={16} />{busy ? 'Preparing…' : 'Download CSV'}</button>
        </div>
      </div>
      {loading ? <LoadingSpinner /> : error ? <ErrorState message={error} onRetry={reload} /> : (<>
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="card p-5"><p className="text-sm text-gray-500">Total complaints</p><p className="text-2xl font-semibold">{data.totals.total}</p></div>
          <div className="card p-5"><p className="text-sm text-gray-500">Average resolution time</p><p className="text-2xl font-semibold">{fmtHours(data.totals.avgResolutionHours)}</p></div>
          <div className="card p-5"><p className="text-sm text-gray-500">Open critical</p><p className="text-2xl font-semibold">{data.totals.critical}</p></div>
        </div>
        <AnalyticsCharts data={data} />
      </>)}
    </div>
  );
}
