import { AlertOctagon, CheckCircle2, ClipboardList, Clock, Loader, Timer } from 'lucide-react';
import useAsync from '../../hooks/useAsync';
import * as admin from '../../services/adminService';
import { fmtHours } from '../../utils/format';
import StatCard from '../../components/common/StatCard';
import AnalyticsCharts from '../../components/admin/AnalyticsCharts';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorState from '../../components/common/ErrorState';

export default function Overview() {
  const { data, loading, error, reload } = useAsync(admin.dashboard, []);
  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorState message={error} onRetry={reload} />;
  const t = data.totals;
  return (
    <div className="space-y-6">
      <div><h1 className="text-2xl font-bold">Overview</h1><p className="text-sm text-gray-500">Live figures from the complaint database.</p></div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard label="Total complaints" value={t.total} icon={ClipboardList} />
        <StatCard label="Pending (new / in review)" value={t.pending} icon={Clock} tone="text-blue-600 bg-blue-50" />
        <StatCard label="In progress (assigned / working)" value={t.inProgress} icon={Loader} tone="text-amber-600 bg-amber-50" />
        <StatCard label="Resolved (incl. closed)" value={t.resolved} icon={CheckCircle2} tone="text-emerald-600 bg-emerald-50" />
        <StatCard label="Open critical complaints" value={t.critical} icon={AlertOctagon} tone="text-red-600 bg-red-50" />
        <StatCard label="Avg. resolution time" value={fmtHours(t.avgResolutionHours)} icon={Timer} tone="text-violet-600 bg-violet-50" />
      </div>
      <AnalyticsCharts data={data} />
    </div>
  );
}
