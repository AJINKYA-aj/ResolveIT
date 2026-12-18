import { BarChart3, Bell, CheckCircle2, Clock, Layers, LayoutDashboard, ListChecks, Loader, UserCircle, Users } from 'lucide-react';
import DashboardLayout from '../components/layout/DashboardLayout';
const nav = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/complaints', label: 'All Complaints', icon: ListChecks },
  { to: '/admin/pending', label: 'Pending Complaints', icon: Clock },
  { to: '/admin/in-progress', label: 'In Progress', icon: Loader },
  { to: '/admin/resolved', label: 'Resolved Complaints', icon: CheckCircle2 },
  { to: '/admin/users', label: 'Users', icon: Users },
  { to: '/admin/categories', label: 'Categories', icon: Layers },
  { to: '/admin/reports', label: 'Reports & Analytics', icon: BarChart3 },
  { to: '/admin/notifications', label: 'Notifications', icon: Bell },
  { to: '/admin/profile', label: 'Profile', icon: UserCircle },
];
export default () => <DashboardLayout nav={nav} base="/admin" roleLabel="Administration" />;
