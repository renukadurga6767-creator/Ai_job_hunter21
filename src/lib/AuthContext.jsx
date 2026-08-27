import React, { createContext, useState, useContext, useEffect, useCallback } from 'react';
import { supabase, isSupabaseConfigured } from './supabaseClient';

const AuthContext = createContext();

const CONFIG_ERROR = 'Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your .env file and restart the dev server.';

/**
 * Merges the Supabase auth user with the optional `profiles` row into the
 * shape the rest of the app expects (Account, Topbar, PageNotFound all read
 * user.full_name / user.email / user.role / etc). Falls back cleanly when
 * the `profiles` table/row doesn't exist yet, so auth works before the
 * database migration in Phase 2F has been applied.
 */
function buildUserView(authUser, profile) {
  if (!authUser) return null;
  return {
    id: authUser.id,
    email: authUser.email,
    full_name: profile?.full_name || authUser.user_metadata?.full_name || authUser.email?.split('@')[0] || 'User',
    role: 'user',
    plan: profile?.plan || 'free',
    notification_prefs: profile?.notification_prefs || {},
    created_date: profile?.created_at || authUser.created_at,
  };
}

async function fetchProfile(userId) {
  const { data, error } = await supabase.from('profiles').select('*').eq('id', userId).single();
  if (error) return null; // table/row may not exist yet — caller falls back to auth user fields
  return data;
}

/**
 * AuthProvider — real Supabase email/password auth. Restores the existing
 * session on load, listens for auth state changes, and keeps a `profiles`
 * row (once the table exists) merged into the `user` object.
 */
export const AuthProvider = ({ children }) => {
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);
  const [isLoadingAuth, setIsLoadingAuth] = useState(true);

  useEffect(() => {
    let mounted = true;

    if (!isSupabaseConfigured) {
      setIsLoadingAuth(false);
      return;
    }

    supabase.auth.getSession().then(async ({ data: { session: initialSession } }) => {
      if (!mounted) return;
      setSession(initialSession);
      if (initialSession?.user) {
        const p = await fetchProfile(initialSession.user.id);
        if (mounted) setProfile(p);
      }
      if (mounted) setIsLoadingAuth(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, newSession) => {
      if (!mounted) return;
      setSession(newSession);
      if (newSession?.user) {
        fetchProfile(newSession.user.id).then((p) => { if (mounted) setProfile(p); });
      } else {
        setProfile(null);
      }
    });

    return () => {
      mounted = false;
      listener?.subscription?.unsubscribe();
    };
  }, []);

  const signUp = useCallback(async (email, password) => {
    if (!isSupabaseConfigured) throw new Error(CONFIG_ERROR);
    const { data, error } = await supabase.auth.signUp({ email, password });
    if (error) throw error;
    // Supabase returns a user with an empty identities array (no error) when
    // the email already belongs to an existing account, to avoid leaking
    // which emails are registered.
    if (data?.user && data.user.identities && data.user.identities.length === 0) {
      throw new Error('An account with this email already exists. Try signing in instead.');
    }
    return { needsEmailConfirmation: !data.session };
  }, []);

  const signIn = useCallback(async (email, password) => {
    if (!isSupabaseConfigured) throw new Error(CONFIG_ERROR);
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    return data;
  }, []);

  const signOut = useCallback(async () => {
    if (!isSupabaseConfigured) return;
    await supabase.auth.signOut();
  }, []);

  const updateProfile = useCallback(async (patch) => {
    if (!session?.user) return;
    const { data, error } = await supabase
      .from('profiles')
      .upsert({ id: session.user.id, ...patch })
      .select()
      .single();
    if (error) throw error;
    setProfile(data);
  }, [session]);

  const user = buildUserView(session?.user, profile);

  return (
    <AuthContext.Provider value={{
      user,
      isLoadingAuth,
      isAuthenticated: !!user,
      signUp,
      signIn,
      signOut,
      logout: signOut,
      updateProfile,
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
