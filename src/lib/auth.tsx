import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { supabase } from './supabase';

type AuthContextType = {
  session: Session | null;
  user: User | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signUp: (email: string, password: string, name: string) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const getDemoSession = (email: string = 'guest@agrivision.ai', name: string = 'Guest Farmer'): Session => ({
  access_token: 'demo-token',
  token_type: 'bearer',
  expires_in: 3600,
  expires_at: Math.floor(Date.now() / 1000) + 3600,
  refresh_token: 'demo-refresh',
  user: {
    id: 'demo-user-id',
    aud: 'authenticated',
    role: 'authenticated',
    email: email,
    email_confirmed_at: new Date().toISOString(),
    phone: '',
    confirmed_at: new Date().toISOString(),
    last_sign_in_at: new Date().toISOString(),
    app_metadata: { provider: 'email' },
    user_metadata: { full_name: name },
    identities: [],
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  }
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const isDemo = localStorage.getItem('agrivision_demo_mode') === 'true';
    const isBypass = localStorage.getItem('agrivision_bypass_auth') === 'true';

    if (isDemo || isBypass) {
      const email = isDemo ? 'guest@agrivision.ai' : (import.meta.env.VITE_WEB_LOGIN || 'guest@agrivision.ai');
      const name = isDemo ? 'Guest Farmer' : 'Puneet Patil';
      setSession(getDemoSession(email, name));
      setLoading(false);
      return;
    }

    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, sess) => {
      if (localStorage.getItem('agrivision_demo_mode') === 'true' || localStorage.getItem('agrivision_bypass_auth') === 'true') return;
      setSession(sess);
    });

    return () => listener.subscription.unsubscribe();
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    const webLogin = import.meta.env.VITE_WEB_LOGIN || '';
    const webPassword = import.meta.env.VITE_WEB_PASSWORD || '';

    if (email === 'guest@agrivision.ai') {
      localStorage.setItem('agrivision_demo_mode', 'true');
      localStorage.setItem('agrivision_bypass_auth', 'true');
      setSession(getDemoSession('guest@agrivision.ai', 'Guest Farmer'));
      return { error: null };
    }

    if (webLogin && email === webLogin && password === webPassword) {
      localStorage.removeItem('agrivision_demo_mode');
      localStorage.setItem('agrivision_bypass_auth', 'true');
      setSession(getDemoSession(email, 'Puneet Patil'));
      return { error: null };
    }

    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return { error: error?.message || null };
  }, []);

  const signUp = useCallback(async (email: string, password: string, name: string) => {
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: name } },
    });
    return { error: error?.message || null };
  }, []);

  const signOut = useCallback(async () => {
    const isDemo = localStorage.getItem('agrivision_demo_mode') === 'true';
    const isBypass = localStorage.getItem('agrivision_bypass_auth') === 'true';

    if (isDemo || isBypass) {
      localStorage.removeItem('agrivision_demo_mode');
      localStorage.removeItem('agrivision_bypass_auth');
      setSession(null);
      return;
    }
    await supabase.auth.signOut();
  }, []);

  return (
    <AuthContext.Provider value={{ session, user: session?.user || null, loading, signIn, signUp, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
