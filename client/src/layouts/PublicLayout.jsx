import { Link, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function PublicLayout() {
  const { user } = useAuth();
  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <Link to="/" className="text-xl font-bold text-brand-700">ResolveIT</Link>
          <nav className="flex items-center gap-2">
            <a href="/#features" className="hidden px-3 text-sm text-gray-600 hover:text-brand-600 sm:block">Features</a>
            <a href="/#how" className="hidden px-3 text-sm text-gray-600 hover:text-brand-600 sm:block">How it works</a>
            {user ? <Link className="btn-primary" to={user.role === 'admin' ? '/admin' : '/app'}>Dashboard</Link> : (<><Link className="btn-secondary" to="/login">Log in</Link><Link className="btn-primary" to="/register">Get Started</Link></>)}
          </nav>
        </div>
      </header>
      <main className="flex-1"><Outlet /></main>
      <footer className="border-t border-gray-200 bg-white py-6 text-center text-sm text-gray-500">© {new Date().getFullYear()} ResolveIT – Smart Complaint & Issue Management</footer>
    </div>
  );
}
