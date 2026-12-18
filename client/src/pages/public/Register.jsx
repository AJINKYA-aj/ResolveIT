import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { errMsg } from '../../services/api';

export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80),
  email: z.string().trim().min(1, 'Email is required').email('Enter a valid email'),
  phone: z.string().trim().regex(/^[+\d][\d\s-]{6,19}$/, 'Enter a valid phone number').optional().or(z.literal('')),
  password: z.string().min(8, 'Password must be at least 8 characters').regex(/[A-Za-z]/, 'Include at least one letter').regex(/\d/, 'Include at least one number'),
  confirmPassword: z.string().min(1, 'Please confirm your password'),
}).refine((d) => d.password === d.confirmPassword, { message: 'Passwords do not match', path: ['confirmPassword'] });

export default function Register() {
  const { register: signUp } = useAuth(); const nav = useNavigate(); const [error, setError] = useState('');
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(registerSchema) });
  const onSubmit = async ({ confirmPassword, ...d }) => {
    setError('');
    try { await signUp(d); toast.success('Account created'); nav('/app', { replace: true }); } catch (e) { setError(errMsg(e)); }
  };
  const F = ({ id, label, type = 'text', auto, optional }) => (
    <div><label className="label" htmlFor={id}>{label}{optional && <span className="text-gray-400"> (optional)</span>}</label><input id={id} type={type} autoComplete={auto} className="input" {...register(id)} />{errors[id] && <p className="err">{errors[id].message}</p>}</div>
  );
  return (
    <div className="mx-auto max-w-md px-4 py-14"><div className="card p-8">
      <h1 className="text-2xl font-bold">Create your account</h1><p className="mt-1 text-sm text-gray-500">Start submitting and tracking complaints.</p>
      <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4" noValidate>
        {F({ id: 'name', label: 'Full name', auto: 'name' })}{F({ id: 'email', label: 'Email', type: 'email', auto: 'email' })}{F({ id: 'phone', label: 'Phone number', type: 'tel', auto: 'tel', optional: true })}
        {F({ id: 'password', label: 'Password', type: 'password', auto: 'new-password' })}{F({ id: 'confirmPassword', label: 'Confirm password', type: 'password', auto: 'new-password' })}
        {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700" role="alert">{error}</p>}
        <button className="btn-primary w-full" disabled={isSubmitting}>{isSubmitting ? 'Creating account…' : 'Create account'}</button>
      </form>
      <p className="mt-6 text-center text-sm text-gray-600">Already registered? <Link className="font-medium text-brand-600" to="/login">Log in</Link></p>
    </div></div>
  );
}
