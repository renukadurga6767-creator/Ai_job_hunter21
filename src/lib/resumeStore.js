import { useState, useCallback, useEffect } from 'react';

const STORAGE_KEY = 'applyiq_resume_draft';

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

let _expId = 0;
let _eduId = 0;

function loadInitialState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_STATE;
    const parsed = JSON.parse(raw);
    const merged = { ...INITIAL_STATE, ...parsed };
    _expId = Math.max(0, ...merged.experiences.map(e => (e.id ?? -1) + 1));
    _eduId = Math.max(0, ...merged.education.map(e => (e.id ?? -1) + 1));
    return merged;
  } catch {
    return INITIAL_STATE;
  }
}

export function useResumeStore() {
  const [data, setData] = useState(loadInitialState);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // storage unavailable/full — draft just won't persist this time
    }
  }, [data]);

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