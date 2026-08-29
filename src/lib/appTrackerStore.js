import { useState, useCallback, useEffect } from 'react';
import { toast } from 'sonner';
import { useAuth } from '@/lib/AuthContext';
import { supabase, isSupabaseConfigured } from '@/lib/supabaseClient';

/**
 * Maps a public.applications row to the shape AppTracker.jsx already uses
 * (it calls this field "date"; the column is "applied_date").
 */
function mapRowToApp(row) {
  return {
    id: row.id,
    company: row.company,
    role: row.role,
    portal: row.portal || '',
    date: row.applied_date || '',
    status: row.status,
    notes: row.notes || '',
  };
}

function toColumns(form) {
  return {
    company: form.company,
    role: form.role,
    portal: form.portal ? form.portal : null,
    applied_date: form.date ? form.date : null,
    status: form.status,
    notes: form.notes ? form.notes : null,
  };
}

/**
 * Persists App Tracker entries to Supabase (public.applications), one row
 * per application, scoped to the authenticated user — replacing the old
 * localStorage("aiq_apps") version. Every action (add/edit/delete/status
 * change) performs its own immediate Supabase call; there is no debounce
 * here since none of these are keystroke-driven the way the resume draft
 * was. Local list ordering (drag-and-drop within a column) is intentionally
 * not persisted — public.applications has no sort-order column — so that
 * stays purely client-side via `setApps`.
 */
export function useAppTrackerStore() {
  const { user } = useAuth();
  const [apps, setApps] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    if (!user?.id || !isSupabaseConfigured) {
      setApps([]);
      setLoading(false);
      return;
    }

    setLoading(true);

    supabase
      .from('applications')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .then(({ data, error }) => {
        if (cancelled) return;
        if (error) {
          toast.error('Failed to load your applications.');
          setApps([]);
        } else {
          setApps((data || []).map(mapRowToApp));
        }
        setLoading(false);
      });

    return () => { cancelled = true; };
  }, [user?.id]);

  const addApp = useCallback(async (form) => {
    if (!user?.id) return;
    const { data: inserted, error } = await supabase
      .from('applications')
      .insert({ user_id: user.id, ...toColumns(form) })
      .select()
      .single();

    if (error) {
      toast.error('Failed to add application. Please try again.');
      throw error;
    }

    const app = mapRowToApp(inserted);
    setApps(prev => [app, ...prev]);
    return app;
  }, [user]);

  const editApp = useCallback(async (id, form) => {
    const { data: updated, error } = await supabase
      .from('applications')
      .update(toColumns(form))
      .eq('id', id)
      .select()
      .single();

    if (error) {
      toast.error('Failed to save changes. Please try again.');
      throw error;
    }

    const app = mapRowToApp(updated);
    setApps(prev => prev.map(a => a.id === id ? app : a));
    return app;
  }, []);

  const deleteApp = useCallback(async (id) => {
    const { error } = await supabase.from('applications').delete().eq('id', id);
    if (error) {
      toast.error('Failed to delete application. Please try again.');
      throw error;
    }
    setApps(prev => prev.filter(a => a.id !== id));
  }, []);

  // Persists a status change only — does not touch local state itself, so
  // callers (inline select, drag-and-drop) can apply their own optimistic
  // update and roll it back on failure.
  const updateStatus = useCallback(async (id, status) => {
    const { error } = await supabase.from('applications').update({ status }).eq('id', id);
    if (error) {
      toast.error('Failed to update status. Please try again.');
      throw error;
    }
  }, []);

  return {
    apps,
    loading,
    setApps,
    addApp,
    editApp,
    deleteApp,
    updateStatus,
  };
}
