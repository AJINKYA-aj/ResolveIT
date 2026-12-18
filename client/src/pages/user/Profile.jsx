import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import * as auth from '../../services/authService';
import { errMsg } from '../../services/api';

const profileSchema = z.object({ name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80), phone: z.string().trim().regex(/^[+\d][\d\s-]{6,19}$/, 'Enter a valid phone number').optional().or(z.literal('')) });
const pwSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z.string().min(8, 'At least 8 characters').regex(/[A-Za-z]/, 'Include a letter').regex(/\d/, 'Include a number'),
  confirm: z.string(),
}).refine((d) => d.newPassword === d.confirm, { message: 'Passwords do not match', path: ['confirm'] });

export default function Profile() {
  const { user, setUser } = useAuth();
  const p = useForm({ resolver: zodResolver(profileSchema), defaultValues: { name: user.name, phone: user.phone || '' } });
  const w = useForm({ resolver: zodResolver(pwSchema) });
  const saveProfile = async (d) => { try { setUser(await auth.updateProfile(d)); toast.success('Profile updated'); } catch (e) { toast.error(errMsg(e)); } };
  const savePw = async ({ currentPassword, newPassword }) => { try { await auth.changePassword({ currentPassword, newPassword }); toast.success('Password changed'); w.reset(); } catch (e) { toast.error(errMsg(e)); } };
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h1 className="text-2xl font-bold">Profile</h1>
      <form onSubmit={p.handleSubmit(saveProfile)} className="card space-y-4 p-6" noValidate>
        <h2 className="font-semibold">Personal information</h2>
        <div><label className="label" htmlFor="email">Email</label><input id="email" className="input bg-gray-50" value={user.email} disabled /></div>
        <div><label className="label" htmlFor="name">Full name</label><input id="name" className="input" {...p.register('name')} />{p.formState.errors.name && <p className="err">{p.formState.errors.name.message}</p>}</div>
        <div><label className="label" htmlFor="phone">Phone</label><input id="phone" className="input" {...p.register('phone')} />{p.formState.errors.phone && <p className="err">{p.formState.errors.phone.message}</p>}</div>
        <button className="btn-primary" disabled={p.formState.isSubmitting}>Save changes</button>
      </form>
      <form onSubmit={w.handleSubmit(savePw)} className="card space-y-4 p-6" noValidate>
        <h2 className="font-semibold">Change password</h2>
        {[['currentPassword', 'Current password', 'current-password'], ['newPassword', 'New password', 'new-password'], ['confirm', 'Confirm new password', 'new-password']].map(([id, label, auto]) => (
          <div key={id}><label className="label" htmlFor={`pw-${id}`}>{label}</label><input id={`pw-${id}`} type="password" autoComplete={auto} className="input" {...w.register(id)} />{w.formState.errors[id] && <p className="err">{w.formState.errors[id].message}</p>}</div>))}
        <button className="btn-primary" disabled={w.formState.isSubmitting}>Update password</button>
      </form>
    </div>
  );
}
