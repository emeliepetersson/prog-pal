import type { Session } from '@supabase/supabase-js';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { supabase } from '@/lib/supabase';

/** 'none' = signed in, but neither a PT nor a client added by a PT. */
export type Role = 'pt' | 'client' | 'none';

type AuthState = {
  /** True until we know whether there is a session and which role it has. */
  loading: boolean;
  session: Session | null;
  role: Role | null;
  /** Re-run role resolution, e.g. after creating a PT profile. */
  refreshRole: () => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthState | null>(null);

async function fetchRole(): Promise<Role> {
  const { data, error } = await supabase.rpc('resolve_session');
  if (error) throw error;
  return data as Role;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [role, setRole] = useState<Role | null>(null);
  const [loading, setLoading] = useState(true);

  const resolve = useCallback(async (next: Session | null) => {
    setSession(next);
    if (!next) {
      setRole(null);
      setLoading(false);
      return;
    }
    try {
      setRole(await fetchRole());
    } catch {
      // Offline or backend error: keep the user signed in, treat role as unknown
      // until the next refresh rather than signing them out.
      setRole(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => resolve(data.session));

    const { data: sub } = supabase.auth.onAuthStateChange((event, next) => {
      // Token refreshes don't change who the user is; avoid re-resolving.
      if (event === 'SIGNED_IN' || event === 'SIGNED_OUT' || event === 'USER_UPDATED') {
        // Defer: calling Supabase inside this callback can deadlock the client.
        setTimeout(() => resolve(next), 0);
      } else {
        setSession(next);
      }
    });
    return () => sub.subscription.unsubscribe();
  }, [resolve]);

  const refreshRole = useCallback(async () => {
    setRole(await fetchRole());
  }, []);

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
  }, []);

  const value = useMemo(
    () => ({ loading, session, role, refreshRole, signOut }),
    [loading, session, role, refreshRole, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
