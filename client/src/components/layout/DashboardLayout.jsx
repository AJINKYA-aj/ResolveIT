import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { LogOut, Menu, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import NotificationDropdown from './NotificationDropdown';

export default function DashboardLayout({ nav, base, roleLabel }) {
  const { user, logout } = useAuth(); const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const doLogout = async () => { await logout(); navigate('/login'); };
  const link = ({ isActive }) => `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition ${isActive ? 'bg-brand-600 text-white' : 'text-indigo-100 hover:bg-white/10'}`;
  return (
    <div className="min-h-screen lg:flex">
      {open && <div className="fixed inset-0 z-30 bg-black/40 lg:hidden" onClick={() => setOpen(false)} />}
      <aside className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-brand-900 p-4 transition-transform lg:static lg:translate-x-0 ${open ? 'translate-x-0' : '-translate-x-full'}`} aria-label="Sidebar">
        <div className="mb-6 flex items-center justify-between px-2">
          <div><p className="text-lg font-bold text-white">ResolveIT</p><p className="text-xs text-indigo-300">{roleLabel}</p></div>
          <button className="text-indigo-200 lg:hidden" onClick={() => setOpen(false)} aria-label="Close menu"><X size={20} /></button>
        </div>
        <nav className="flex-1 space-y-1 overflow-y-auto">
          {nav.map(({ to, label, icon: Icon, end }) => <NavLink key={to} to={to} end={end} className={link} onClick={() => setOpen(false)}><Icon size={18} />{label}</NavLink>)}
        </nav>
        <button onClick={doLogout} className="mt-4 flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-indigo-100 hover:bg-white/10"><LogOut size={18} />Logout</button>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex items-center justify-between border-b border-gray-200 bg-white px-4 py-2.5 sm:px-6">
          <button className="rounded p-2 text-gray-600 hover:bg-gray-100 lg:hidden" onClick={() => setOpen(true)} aria-label="Open menu"><Menu size={20} /></button>
          <div className="ml-auto flex items-center gap-3">
            <NotificationDropdown base={base} />
            <div className="hidden text-right sm:block"><p className="text-sm font-medium leading-tight">{user.name}</p><p className="text-xs text-gray-500">{user.email}</p></div>
          </div>
        </header>
        <main className="flex-1 p-4 sm:p-6 lg:p-8"><Outlet /></main>
      </div>
    </div>
  );
}
