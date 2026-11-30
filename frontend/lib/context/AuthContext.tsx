'use client';
import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { User } from '@/lib/types';
import { isMockMode } from '@/lib/mockProvider';

type AuthState = { user: User | null; ready: boolean; error: string | null; signIn: (email: string, password: string) => Promise<void>; signOut: () => void };
const AuthContext = createContext<AuthState | null>(null);
const mockUser: User = { id: 'mock', hospitalId: 'mock', name: 'Demo Admin', email: 'mock@hms360.local', role: 'admin' };

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const queryClient = useQueryClient();
  const router = useRouter();
  const signOut = useCallback(() => {
    sessionStorage.removeItem('hms_token');
    setUser(null); setReady(true); setError(null);
    void queryClient.cancelQueries();
    queryClient.clear();
    router.replace('/login');
  }, [queryClient, router]);
  useEffect(() => {
    let active = true;
    const token = sessionStorage.getItem('hms_token');
    if (!token) { setReady(true); }
    else if (isMockMode()) { setUser(mockUser); setReady(true); }
    else api.auth.me().then(value => { if (active && sessionStorage.getItem('hms_token') === token) setUser(value); })
      .catch(reason => { if (active) setError(reason instanceof Error ? reason.message : 'Cannot validate session'); })
      .finally(() => { if (active) setReady(true); });
    window.addEventListener('hms:unauthorized', signOut);
    return () => { active = false; window.removeEventListener('hms:unauthorized', signOut); };
  }, [signOut]);
  async function signIn(email: string, password: string) {
    await queryClient.cancelQueries();
    queryClient.clear();
    setUser(null);
    sessionStorage.removeItem('hms_token');
    const result = isMockMode() ? { access_token: 'mock', user: mockUser } : await api.auth.login(email, password);
    sessionStorage.setItem('hms_token', result.access_token);
    setUser(result.user); setReady(true); setError(null);
    router.replace('/dashboard');
  }
  return <AuthContext.Provider value={{ user, ready, error, signIn, signOut }}>{children}</AuthContext.Provider>;
}
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('AuthProvider is required');
  return context;
}
export function RequireAuth({ children }: { children: React.ReactNode }) {
  const { user, ready, error } = useAuth();
  const router = useRouter();
  useEffect(() => { if (ready && !user && !error) router.replace('/login'); }, [ready, user, error, router]);
  if (!ready) return <p className="p-8 text-slate-600">Checking your session…</p>;
  if (!user && error) return <div className="p-8"><p>Unable to validate your session: {error}</p><a href="/login">Return to sign in</a></div>;
  if (!user) return null;
  return <>{children}</>;
}
