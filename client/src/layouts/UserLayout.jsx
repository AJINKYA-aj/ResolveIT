import { Bell, FilePlus2, LayoutDashboard, ListChecks, UserCircle } from 'lucide-react';
import DashboardLayout from '../components/layout/DashboardLayout';
const nav = [
  { to: '/app', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/app/complaints', label: 'My Complaints', icon: ListChecks, end: true },
  { to: '/app/complaints/new', label: 'Submit Complaint', icon: FilePlus2 },
  { to: '/app/notifications', label: 'Notifications', icon: Bell },
  { to: '/app/profile', label: 'Profile', icon: UserCircle },
];
export default () => <DashboardLayout nav={nav} base="/app" roleLabel="User workspace" />;
