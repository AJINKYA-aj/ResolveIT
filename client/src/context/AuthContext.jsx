import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import * as auth from '../services/authService';

const Ctx = createContext(null);
export const useAuth = () => useContext(Ctx);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => { auth.me().then(setUser).catch(() => setUser(null)).finally(() => setLoading(false)); }, []);
  useEffect(() => {
    const onExpired = () => setUser((u) => { if (u) toast.error('Your session has expired. Please log in again.'); return null; });
    window.addEventListener('auth:expired', onExpired);
    return () => window.removeEventListener('auth:expired', onExpired);
  }, []);

  const login = useCallback(async (d) => { const u = await auth.login(d); setUser(u); return u; }, []);
  const register = useCallback(async (d) => { const u = await auth.register(d); setUser(u); return u; }, []);
  const logout = useCallback(async () => { try { await auth.logout(); } finally { setUser(null); } }, []);
  const value = useMemo(() => ({ user, setUser, loading, login, register, logout }), [user, loading, login, register, logout]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
