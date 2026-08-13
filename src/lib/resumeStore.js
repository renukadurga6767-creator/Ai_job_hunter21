import { useState, useCallback } from 'react';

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

export function useResumeStore() {
  const [data, setData] = useState(INITIAL_STATE);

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