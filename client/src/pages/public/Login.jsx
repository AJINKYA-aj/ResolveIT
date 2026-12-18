import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { errMsg } from '../../services/api';

const schema = z.object({ email: z.string().trim().min(1, 'Email is required').email('Enter a valid email'), password: z.string().min(1, 'Password is required') });

export default function Login() {
  const { login } = useAuth(); const nav = useNavigate(); const loc = useLocation();
  const [error, setError] = useState('');
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(schema) });
  const onSubmit = async (d) => {
    setError('');
    try { const u = await login(d); toast.success(`Welcome back, ${u.name.split(' ')[0]}`); nav(loc.state?.from || (u.role === 'admin' ? '/admin' : '/app'), { replace: true }); }
    catch (e) { setError(errMsg(e)); }
  };
  return (
    <div className="mx-auto max-w-md px-4 py-14">
      <div className="card p-8">
        <h1 className="text-2xl font-bold">Log in</h1><p className="mt-1 text-sm text-gray-500">Access your ResolveIT account.</p>
        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4" noValidate>
          <div><label className="label" htmlFor="email">Email</label><input id="email" type="email" autoComplete="email" className="input" {...register('email')} />{errors.email && <p className="err">{errors.email.message}</p>}</div>
          <div><label className="label" htmlFor="password">Password</label><input id="password" type="password" autoComplete="current-password" className="input" {...register('password')} />{errors.password && <p className="err">{errors.password.message}</p>}</div>
          {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700" role="alert">{error}</p>}
          <button className="btn-primary w-full" disabled={isSubmitting}>{isSubmitting ? 'Logging in…' : 'Log in'}</button>
        </form>
        <p className="mt-6 text-center text-sm text-gray-600">New here? <Link className="font-medium text-brand-600" to="/register">Create an account</Link></p>
      </div>
    </div>
  );
}
