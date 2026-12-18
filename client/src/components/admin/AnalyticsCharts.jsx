import { Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { CHART_COLORS } from '../../utils/constants';

const Box = ({ title, children, empty }) => (
  <div className="card p-5"><h3 className="mb-4 text-sm font-semibold text-gray-800">{title}</h3>
    <div className="h-64">{empty ? <p className="flex h-full items-center justify-center text-sm text-gray-400">No data yet</p> : <ResponsiveContainer width="100%" height="100%">{children}</ResponsiveContainer>}</div></div>
);

export default function AnalyticsCharts({ data }) {
  const none = (rows) => rows.every((r) => r.count === 0);
  const noTrend = data.trends.every((t) => t.submitted === 0 && t.resolved === 0);
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <Box title="Complaints by status" empty={none(data.byStatus)}>
        <PieChart><Pie data={data.byStatus.filter((s) => s.count)} dataKey="count" nameKey="name" innerRadius={50} outerRadius={85} paddingAngle={2}>{data.byStatus.filter((s) => s.count).map((_, i) => <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />)}</Pie><Tooltip /><Legend /></PieChart>
      </Box>
      <Box title="Complaints by priority" empty={none(data.byPriority)}>
        <BarChart data={data.byPriority}><CartesianGrid strokeDasharray="3 3" vertical={false} /><XAxis dataKey="name" /><YAxis allowDecimals={false} /><Tooltip /><Bar dataKey="count" radius={[4, 4, 0, 0]}>{data.byPriority.map((p) => <Cell key={p.name} fill={{ Low: '#0ea5e9', Medium: '#eab308', High: '#f97316', Critical: '#dc2626' }[p.name]} />)}</Bar></BarChart>
      </Box>
      <Box title="Complaints by category" empty={data.byCategory.length === 0}>
        <BarChart data={data.byCategory} layout="vertical" margin={{ left: 20 }}><CartesianGrid strokeDasharray="3 3" horizontal={false} /><XAxis type="number" allowDecimals={false} /><YAxis type="category" dataKey="name" width={120} tick={{ fontSize: 12 }} /><Tooltip /><Bar dataKey="count" fill="#4f46e5" radius={[0, 4, 4, 0]} /></BarChart>
      </Box>
      <Box title="Submission trends (last 12 months)" empty={noTrend}>
        <LineChart data={data.trends}><CartesianGrid strokeDasharray="3 3" vertical={false} /><XAxis dataKey="label" tick={{ fontSize: 12 }} /><YAxis allowDecimals={false} /><Tooltip /><Legend /><Line type="monotone" dataKey="submitted" stroke="#4f46e5" strokeWidth={2} name="Submitted" /><Line type="monotone" dataKey="resolved" stroke="#10b981" strokeWidth={2} name="Resolved" /></LineChart>
      </Box>
    </div>
  );
}
