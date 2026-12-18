import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bell } from 'lucide-react';
import * as svc from '../../services/notificationService';
import { fmtDateTime } from '../../utils/format';

export default function NotificationDropdown({ base }) {
  const [data, setData] = useState({ items: [], unreadCount: 0 });
  const [open, setOpen] = useState(false);
  const ref = useRef(null); const nav = useNavigate();

  const load = useCallback(() => svc.list({ limit: 6 }).then(setData).catch(() => {}), []);
  useEffect(() => { load(); const t = setInterval(load, 30000); return () => clearInterval(t); }, [load]);
  useEffect(() => { const h = (e) => ref.current && !ref.current.contains(e.target) && setOpen(false); document.addEventListener('mousedown', h); return () => document.removeEventListener('mousedown', h); }, []);

  const click = async (n) => {
    if (!n.isRead) await svc.markRead(n._id).catch(() => {});
    setOpen(false); load();
    if (n.complaint) nav(`${base}/complaints/${n.complaint._id}`);
  };
  return (
    <div className="relative" ref={ref}>
      <button className="relative rounded-full p-2 text-gray-600 hover:bg-gray-100" onClick={() => { setOpen(!open); if (!open) load(); }} aria-label={`Notifications, ${data.unreadCount} unread`}>
        <Bell size={20} />
        {data.unreadCount > 0 && <span className="absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-semibold text-white">{data.unreadCount > 9 ? '9+' : data.unreadCount}</span>}
      </button>
      {open && (
        <div className="card absolute right-0 z-40 mt-2 w-80 max-w-[90vw] overflow-hidden shadow-lg">
          <div className="border-b px-4 py-2.5 text-sm font-semibold">Notifications</div>
          {data.items.length === 0 ? <p className="p-4 text-sm text-gray-500">You're all caught up.</p> : (
            <ul className="max-h-80 divide-y overflow-y-auto">
              {data.items.map((n) => (
                <li key={n._id}><button onClick={() => click(n)} className={`block w-full px-4 py-3 text-left hover:bg-gray-50 ${n.isRead ? '' : 'bg-brand-50/60'}`}>
                  <p className="text-sm font-medium text-gray-900">{n.title}</p><p className="line-clamp-2 text-xs text-gray-600">{n.message}</p><p className="mt-1 text-[11px] text-gray-400">{fmtDateTime(n.createdAt)}</p>
                </button></li>
              ))}
            </ul>
          )}
          <Link to={`${base}/notifications`} onClick={() => setOpen(false)} className="block border-t px-4 py-2.5 text-center text-sm font-medium text-brand-600 hover:bg-gray-50">View all</Link>
        </div>
      )}
    </div>
  );
}
