// Who is signed in, and whether they've set up their profile yet. Drives which screens are reachable.
import type { Session } from '@supabase/supabase-js';
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';

import { api } from '@/lib/api';
import { supabase } from '@/lib/supabase';

type Auth = {
  /** undefined while loading the saved session from the phone. */
  session: Session | null | undefined;
  /** undefined while checking; null when the player hasn't picked a display name yet. */
  displayName: string | null | undefined;
  refreshProfile: () => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<Auth | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null | undefined>(undefined);
  // Kept with the user id it belongs to, so switching accounts never shows the old name.
  const [profile, setProfile] = useState<{ userId: string; name: string | null } | null>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = supabase.auth.onAuthStateChange((_event, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);

  const userId = session?.user.id;
  const displayName = userId && profile?.userId === userId ? profile.name : undefined;

  const refreshProfile = useCallback(async () => {
    if (!userId) return;
    setProfile(await loadProfile(userId));
  }, [userId]);

  useEffect(() => {
    if (!userId) return;
    let live = true;
    loadProfile(userId).then((p) => live && setProfile(p));
    return () => {
      live = false;
    };
  }, [userId]);

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
  }, []);

  return (
    <AuthContext.Provider value={{ session, displayName, refreshProfile, signOut }}>{children}</AuthContext.Provider>
  );
}

async function loadProfile(userId: string): Promise<{ userId: string; name: string | null }> {
  try {
    const today = await api.getToday();
    return { userId, name: today.profile?.display_name ?? null };
  } catch {
    // Offline or server trouble: show the name screen; saving there reports the problem.
    return { userId, name: null };
  }
}

export function useAuth(): Auth {
  const auth = useContext(AuthContext);
  if (!auth) throw new Error('useAuth must be used inside AuthProvider');
  return auth;
}
