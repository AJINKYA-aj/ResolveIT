import { Navigate, Route, Routes } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute';
import RoleRoute from './RoleRoute';
import PublicLayout from '../layouts/PublicLayout';
import UserLayout from '../layouts/UserLayout';
import AdminLayout from '../layouts/AdminLayout';
import Landing from '../pages/public/Landing';
import Login from '../pages/public/Login';
import Register from '../pages/public/Register';
import UserDashboard from '../pages/user/UserDashboard';
import SubmitComplaint from '../pages/user/SubmitComplaint';
import ComplaintList from '../pages/user/ComplaintList';
import ComplaintDetails from '../pages/user/ComplaintDetails';
import Notifications from '../pages/user/Notifications';
import Profile from '../pages/user/Profile';
import Overview from '../pages/admin/Overview';
import Users from '../pages/admin/Users';
import UserDetail from '../pages/admin/UserDetail';
import Categories from '../pages/admin/Categories';
import Reports from '../pages/admin/Reports';
import { useAuth } from '../context/AuthContext';

const GuestOnly = ({ children }) => { const { user } = useAuth(); return user ? <Navigate to={user.role === 'admin' ? '/admin' : '/app'} replace /> : children; };

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<GuestOnly><Login /></GuestOnly>} />
        <Route path="/register" element={<GuestOnly><Register /></GuestOnly>} />
      </Route>
      <Route element={<ProtectedRoute />}>
        <Route element={<RoleRoute role="user" />}>
          <Route path="/app" element={<UserLayout />}>
            <Route index element={<UserDashboard />} />
            <Route path="complaints" element={<ComplaintList />} />
            <Route path="complaints/new" element={<SubmitComplaint />} />
            <Route path="complaints/:id" element={<ComplaintDetails />} />
            <Route path="notifications" element={<Notifications />} />
            <Route path="profile" element={<Profile />} />
          </Route>
        </Route>
        <Route element={<RoleRoute role="admin" />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<Overview />} />
            <Route path="complaints" element={<ComplaintList admin title="All Complaints" />} />
            <Route path="pending" element={<ComplaintList admin title="Pending Complaints" fixed={{ statusGroup: 'pending' }} />} />
            <Route path="in-progress" element={<ComplaintList admin title="In Progress" fixed={{ statusGroup: 'active' }} />} />
            <Route path="resolved" element={<ComplaintList admin title="Resolved Complaints" fixed={{ statusGroup: 'resolved' }} />} />
            <Route path="complaints/:id" element={<ComplaintDetails admin />} />
            <Route path="users" element={<Users />} />
            <Route path="users/:id" element={<UserDetail />} />
            <Route path="categories" element={<Categories />} />
            <Route path="reports" element={<Reports />} />
            <Route path="notifications" element={<Notifications />} />
            <Route path="profile" element={<Profile />} />
          </Route>
        </Route>
      </Route>
      <Route path="*" element={<div className="p-10 text-center"><h1 className="text-2xl font-semibold">Page not found</h1><a className="btn-primary mt-4" href="/">Go home</a></div>} />
    </Routes>
  );
}
