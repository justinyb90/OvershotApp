// Who is signed in, and whether they've set up their profile yet. Drives which screens are reachable.
//
// Players don't need an account to play (CLAUDE.md section 4, item 7). "Play now" signs them in as a Supabase
// anonymous user: a real user id, so every game rule on the server works the same, but no email or password.
// They can add an email later (account screen) to keep their streak and history; the user id stays the same.
import type { Session } from '@supabase/supabase-js';
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';

import { api } from '@/lib/api';
import { supabase } from '@/lib/supabase';

/** Name a guest plays under until they create an account. Not shown to other players. */
export const GUEST_NAME = 'Guest';

type Auth = {
  /** undefined while loading the saved session from the phone. */
  session: Session | null | undefined;
  /** True for a player who tapped "Play now" and hasn't added an email yet. */
  isGuest: boolean;
  /** undefined while checking; null when the player hasn't picked a display name yet. */
  displayName: string | null | undefined;
  refreshProfile: () => Promise<void>;
  /** Signs in without an account and sets up a guest profile. Failures land in guestError. */
  playAsGuest: () => Promise<void>;
  /** Why the last "Play now" failed. Kept here because the welcome screen unmounts while it runs. */
  guestError: string | null;
  signOut: () => Promise<void>;
  /** Signed out: true shows the sign-in screen, false the welcome ("Play now") screen. */
  showSignIn: boolean;
  setShowSignIn: (v: boolean) => void;
};

const AuthContext = createContext<Auth | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null | undefined>(undefined);
  // Kept with the user id it belongs to, so switching accounts never shows the old name.
  const [profile, setProfile] = useState<{ userId: string; name: string | null } | null>(null);
  // While playAsGuest runs, its own result decides the profile (the automatic load would race it).
  const settingUpGuest = useRef(false);
  const [guestError, setGuestError] = useState<string | null>(null);
  const [showSignIn, setShowSignIn] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = supabase.auth.onAuthStateChange((_event, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);

  const userId = session?.user.id;
  const isGuest = session?.user.is_anonymous === true;
  const displayName = userId && profile?.userId === userId ? profile.name : undefined;

  const refreshProfile = useCallback(async () => {
    if (!userId) return;
    setProfile(await loadProfile(userId));
  }, [userId]);

  useEffect(() => {
    if (!userId || settingUpGuest.current) return;
    let live = true;
    loadProfile(userId).then((p) => live && !settingUpGuest.current && setProfile(p));
    return () => {
      live = false;
    };
  }, [userId]);

  const playAsGuest = useCallback(async () => {
    settingUpGuest.current = true;
    setGuestError(null);
    try {
      const { data, error } = await supabase.auth.signInAnonymously();
      if (error || !data.user) throw error ?? new Error('No user returned');
      try {
        // "Play now" sits next to the 13+ checkbox, so the confirmation is real (section 1, rule 7).
        await api.saveProfile(GUEST_NAME);
      } catch (e) {
        // Don't leave a half-made guest on the phone; the welcome screen shows the error.
        await supabase.auth.signOut();
        throw e;
      }
      setProfile({ userId: data.user.id, name: GUEST_NAME });
    } catch (e) {
      const msg = e instanceof Error ? e.message.toLowerCase() : '';
      setGuestError(
        msg.includes('anonymous sign-ins are disabled')
          ? 'Playing without an account isn’t switched on yet. Turn on anonymous sign-ins in Supabase (see the README), or sign in below.'
          : msg.includes('rate limit') || msg.includes('too many')
            ? 'Too many new players from this network in the last hour. Try again later, or sign in below.'
            : 'Couldn’t start. Check your connection and try again.',
      );
    } finally {
      settingUpGuest.current = false;
    }
  }, []);

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
  }, []);

  return (
    <AuthContext.Provider value={{
        session,
        isGuest,
        displayName,
        refreshProfile,
        playAsGuest,
        guestError,
        signOut,
        showSignIn,
        setShowSignIn,
      }}>
      {children}
    </AuthContext.Provider>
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
