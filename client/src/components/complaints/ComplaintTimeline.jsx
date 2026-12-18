import { CheckCircle2, MessageSquare, PlusCircle, RefreshCcw, UserCheck, Flag, Pencil, Lock } from 'lucide-react';
import { fmtDateTime } from '../../utils/format';

const META = {
  created: { icon: PlusCircle, color: 'text-brand-600', text: () => 'Complaint submitted' },
  status_changed: { icon: CheckCircle2, color: 'text-emerald-600', text: (e) => `Status changed: ${e.previousValue} → ${e.newValue}` },
  priority_changed: { icon: Flag, color: 'text-orange-600', text: (e) => `Priority changed: ${e.previousValue} → ${e.newValue}` },
  assigned: { icon: UserCheck, color: 'text-violet-600', text: (e) => `Assigned: ${e.previousValue} → ${e.newValue}` },
  comment_added: { icon: MessageSquare, color: 'text-sky-600', text: () => 'Comment added' },
  internal_note_added: { icon: Lock, color: 'text-gray-600', text: () => 'Internal note added' },
  reopened: { icon: RefreshCcw, color: 'text-red-600', text: (e) => `Reopened (was ${e.previousValue})` },
  updated: { icon: Pencil, color: 'text-gray-600', text: () => 'Details edited' },
};

export default function ComplaintTimeline({ history = [] }) {
  if (!history.length) return <p className="text-sm text-gray-500">No activity yet.</p>;
  return (
    <ol className="relative space-y-5 border-l border-gray-200 pl-6">
      {history.map((e) => {
        const m = META[e.action] || META.updated; const Icon = m.icon;
        return (
          <li key={e._id} className="relative">
            <span className={`absolute -left-[34px] rounded-full bg-white p-1 ${m.color}`}><Icon size={18} /></span>
            <p className="text-sm font-medium text-gray-900">{m.text(e)}</p>
            {e.remarks && <p className="mt-0.5 text-sm text-gray-600">“{e.remarks}”</p>}
            <p className="mt-0.5 text-xs text-gray-500">{e.performedBy?.name || 'Unknown'} · {fmtDateTime(e.createdAt)}</p>
          </li>
        );
      })}
    </ol>
  );
}
