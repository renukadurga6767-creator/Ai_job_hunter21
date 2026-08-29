import { useState, useCallback, useEffect, useRef } from 'react';
import { toast } from 'sonner';
import { useAuth } from '@/lib/AuthContext';
import { supabase, isSupabaseConfigured } from '@/lib/supabaseClient';

const INITIAL_STATE = {
  name: '',
  title: '',
  email: '',
  phone: '',
  location: '',
  linkedin: '',
  summary: '',
  experiences: [],
  education: [],
  skills: [],
  selectedTemplate: 'modern',
  jobDesc: '',
};

const SAVE_DELAY_MS = 1000;

let _expId = 0;
let _eduId = 0;

function reseedIdCounters(state) {
  _expId = Math.max(0, ...state.experiences.map(e => (e.id ?? -1) + 1));
  _eduId = Math.max(0, ...state.education.map(e => (e.id ?? -1) + 1));
}

/**
 * Persists the single resume draft to Supabase (public.resumes), one row
 * per user, replacing the old localStorage("applyiq_resume_draft") version.
 * The returned API is unchanged so ResumeForm/SmartResumeEditor/etc need no
 * changes — only the storage mechanism behind `data`/`setData` is different.
 */
export function useResumeStore() {
  const { user } = useAuth();
  const [data, setData] = useState(INITIAL_STATE);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const dataRef = useRef(data);
  dataRef.current = data;

  const rowIdRef = useRef(null);
  const readyRef = useRef(false);
  const creatingRef = useRef(null);
  const saveTimerRef = useRef(null);
  const saveTokenRef = useRef(0);

  // Load this user's resume row on mount / when the signed-in user changes.
  useEffect(() => {
    let cancelled = false;
    readyRef.current = false;
    rowIdRef.current = null;
    creatingRef.current = null;

    if (!user?.id) {
      setData(INITIAL_STATE);
      reseedIdCounters(INITIAL_STATE);
      setError(null);
      setLoading(false);
      readyRef.current = true;
      return;
    }

    if (!isSupabaseConfigured) {
      setData(INITIAL_STATE);
      reseedIdCounters(INITIAL_STATE);
      setError('Supabase is not configured — resume changes will not be saved.');
      setLoading(false);
      readyRef.current = true;
      return;
    }

    setLoading(true);
    setError(null);

    supabase
      .from('resumes')
      .select('*')
      .eq('user_id', user.id)
      .maybeSingle()
      .then(({ data: row, error: fetchError }) => {
        if (cancelled) return;

        if (fetchError) {
          toast.error('Failed to load your saved resume.');
          setError('Failed to load your saved resume.');
          setData(INITIAL_STATE);
          reseedIdCounters(INITIAL_STATE);
        } else if (row) {
          rowIdRef.current = row.id;
          const merged = {
            ...INITIAL_STATE,
            ...row.data,
            selectedTemplate: row.data?.selectedTemplate || row.selected_template || 'modern',
          };
          reseedIdCounters(merged);
          setData(merged);
        } else {
          setData(INITIAL_STATE);
          reseedIdCounters(INITIAL_STATE);
        }

        setLoading(false);
        readyRef.current = true;
      });

    return () => { cancelled = true; };
  }, [user?.id]);

  // Ensures a resumes row exists for this user, creating it at most once
  // even if multiple saves race to do so concurrently.
  const ensureRowId = useCallback((seedData) => {
    if (rowIdRef.current) return Promise.resolve(rowIdRef.current);
    if (!creatingRef.current) {
      creatingRef.current = supabase
        .from('resumes')
        .insert({
          user_id: user.id,
          title: 'Untitled Resume',
          data: seedData,
          selected_template: seedData.selectedTemplate,
        })
        .select()
        .single()
        .then(({ data: inserted, error: insertError }) => {
          creatingRef.current = null;
          if (insertError) throw insertError;
          rowIdRef.current = inserted.id;
          return inserted.id;
        })
        .catch((err) => {
          creatingRef.current = null;
          throw err;
        });
    }
    return creatingRef.current;
  }, [user]);

  const saveNow = useCallback(async (payloadData) => {
    if (!user?.id || !isSupabaseConfigured) return;
    const token = ++saveTokenRef.current;

    try {
      const id = await ensureRowId(payloadData);
      if (token !== saveTokenRef.current) return; // superseded by a newer save

      const { error: updateError } = await supabase
        .from('resumes')
        .update({
          data: payloadData,
          selected_template: payloadData.selectedTemplate,
          updated_at: new Date().toISOString(),
        })
        .eq('id', id);

      if (updateError) throw updateError;
    } catch {
      toast.error('Failed to save your resume changes.');
    }
  }, [user, ensureRowId]);

  const saveNowRef = useRef(saveNow);
  saveNowRef.current = saveNow;

  // Debounced autosave — fires ~1s after changes stop, not on every keystroke.
  useEffect(() => {
    if (!readyRef.current || loading || !user?.id || !isSupabaseConfigured) return;

    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(() => {
      saveNowRef.current(dataRef.current);
    }, SAVE_DELAY_MS);

    return () => {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    };
  }, [data, loading, user?.id]);

  // Flush a pending save on unmount so a quick edit-then-navigate isn't lost.
  useEffect(() => {
    return () => {
      if (saveTimerRef.current) {
        clearTimeout(saveTimerRef.current);
        saveNowRef.current(dataRef.current);
      }
    };
  }, []);

  const updateField = useCallback((field, value) => {
    setData(prev => ({ ...prev, [field]: value }));
  }, []);

  const addExperience = useCallback(() => {
    setData(prev => ({
      ...prev,
      experiences: [...prev.experiences, { id: _expId++, title: '', company: '', from: '', to: '', desc: '' }],
    }));
  }, []);

  const updateExperience = useCallback((id, field, value) => {
    setData(prev => ({
      ...prev,
      experiences: prev.experiences.map(e => e.id === id ? { ...e, [field]: value } : e),
    }));
  }, []);

  const removeExperience = useCallback((id) => {
    setData(prev => ({
      ...prev,
      experiences: prev.experiences.filter(e => e.id !== id),
    }));
  }, []);

  const addEducation = useCallback(() => {
    setData(prev => ({
      ...prev,
      education: [...prev.education, { id: _eduId++, school: '', degree: '', field: '', year: '' }],
    }));
  }, []);

  const updateEducation = useCallback((id, field, value) => {
    setData(prev => ({
      ...prev,
      education: prev.education.map(e => e.id === id ? { ...e, [field]: value } : e),
    }));
  }, []);

  const removeEducation = useCallback((id) => {
    setData(prev => ({
      ...prev,
      education: prev.education.filter(e => e.id !== id),
    }));
  }, []);

  const addSkill = useCallback((skill) => {
    if (!skill || data.skills.includes(skill)) return;
    setData(prev => ({ ...prev, skills: [...prev.skills, skill] }));
  }, [data.skills]);

  const removeSkill = useCallback((index) => {
    setData(prev => ({
      ...prev,
      skills: prev.skills.filter((_, i) => i !== index),
    }));
  }, []);

  const addMultipleSkills = useCallback((newSkills) => {
    setData(prev => ({
      ...prev,
      skills: [...new Set([...prev.skills, ...newSkills])],
    }));
  }, []);

  return {
    data,
    loading,
    error,
    updateField,
    addExperience,
    updateExperience,
    removeExperience,
    addEducation,
    updateEducation,
    removeEducation,
    addSkill,
    removeSkill,
    addMultipleSkills,
    setData,
  };
}
