import React, { useState } from 'react';
import { User, Sparkles, Briefcase, GraduationCap, Zap, Target, Plus, X } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import FormCard from '@/components/shared/FormCard';
import AiButton from '@/components/shared/AiButton';
import ResumeUploader from '@/components/shared/ResumeUploader';
import { invokeLLM } from '@/api/aiClient';
import { toast } from 'sonner';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function ResumeForm({ data, store }) {
  const [aiLoading, setAiLoading] = useState({});
  const emailInvalid = data.email.trim().length > 0 && !EMAIL_RE.test(data.email.trim());

  const enhanceSummary = async () => {
    if (!data.summary && !data.title) { toast.error('Add a job title or write a summary first.'); return; }
    setAiLoading(p => ({ ...p, summary: true }));
    try {
      const res = await invokeLLM({
        prompt: `You are an expert resume writer for Indian job seekers. Write a powerful 2-3 sentence ATS-optimized professional summary.\nJob Title: ${data.title || 'Professional'}\nCurrent Summary: ${data.summary || 'None'}\nReturn ONLY the summary text, nothing else.`,
      });
      store.updateField('summary', res.trim());
      toast.success('Summary enhanced by AI');
    } catch (err) {
      toast.error(err.message || 'Failed to enhance summary. Please try again.');
    } finally { setAiLoading(p => ({ ...p, summary: false })); }
  };

  const suggestSkills = async () => {
    if (!data.title && !data.jobDesc) { toast.error('Add a job title or paste a job description first.'); return; }
    setAiLoading(p => ({ ...p, skills: true }));
    try {
      const res = await invokeLLM({
        prompt: `List 10-12 relevant skills for this role in India.\nJob Title: ${data.title || 'Professional'}\nJob Description: ${data.jobDesc || 'Not provided'}\nReturn ONLY a comma-separated list. No explanation.\nExample: Python, SQL, REST APIs, Git, Agile`,
      });
      const newSkills = res.split(',').map(s => s.trim()).filter(Boolean);
      store.addMultipleSkills(newSkills.slice(0, 10));
      toast.success('Skills suggested by AI');
    } catch (err) {
      toast.error(err.message || 'Failed to suggest skills. Please try again.');
    } finally { setAiLoading(p => ({ ...p, skills: false })); }
  };

  const handleSkillKey = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      store.addSkill(e.target.value.trim());
      e.target.value = '';
    }
  };

  const handleParsedData = (parsed) => {
    if (parsed.name) store.updateField('name', parsed.name);
    if (parsed.title) store.updateField('title', parsed.title);
    if (parsed.email) store.updateField('email', parsed.email);
    if (parsed.phone) store.updateField('phone', parsed.phone);
    if (parsed.location) store.updateField('location', parsed.location);
    if (parsed.linkedin) store.updateField('linkedin', parsed.linkedin);
    if (parsed.summary) store.updateField('summary', parsed.summary);
    if (parsed.skills?.length) store.addMultipleSkills(parsed.skills);
    if (parsed.experiences?.length) {
      parsed.experiences.forEach(exp => {
        store.addExperience();
      });
      // Set data directly after adding entries
      store.setData(prev => ({
        ...prev,
        experiences: parsed.experiences.map((e, i) => ({ id: i, title: e.title || '', company: e.company || '', from: e.from || '', to: e.to || '', desc: e.desc || '' })),
        education: parsed.education?.length
          ? parsed.education.map((e, i) => ({ id: i, school: e.school || '', degree: e.degree || '', field: e.field || '', year: e.year || '' }))
          : prev.education,
      }));
    } else if (parsed.education?.length) {
      store.setData(prev => ({
        ...prev,
        education: parsed.education.map((e, i) => ({ id: i, school: e.school || '', degree: e.degree || '', field: e.field || '', year: e.year || '' })),
      }));
    }
  };

  return (
    <div className="p-5 md:p-7 pb-24 overflow-y-auto">
      <div className="mb-5">
        <h2 className="font-body text-xl md:text-2xl font-bold">Build Your Resume</h2>
        <p className="text-muted-foreground text-sm mt-0.5">Fill in your details — live preview updates as you type</p>
      </div>

      {/* Upload existing resume */}
      <div className="bg-primary/5 border border-primary/20 rounded-2xl p-4 mb-5">
        <p className="text-xs font-semibold text-primary mb-1">⚡ Auto-fill from existing resume</p>
        <p className="text-[11px] text-muted-foreground mb-3">Upload your current resume and AI will extract & fill all sections automatically.</p>
        <ResumeUploader
          label=""
          parseStructured={true}
          onTextExtracted={(text) => store.updateField('summary', text.slice(0, 500))}
          onDataParsed={handleParsedData}
        />
      </div>

      {/* Personal */}
      <FormCard icon={<User size={16} className="text-primary" />} title="Personal Details">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Input placeholder="Full Name" value={data.name} onChange={e => store.updateField('name', e.target.value)} />
          <Input placeholder="Target Job Title" value={data.title} onChange={e => store.updateField('title', e.target.value)} />
          <div>
            <Input
              placeholder="Email"
              type="email"
              value={data.email}
              onChange={e => store.updateField('email', e.target.value)}
              className={emailInvalid ? 'border-destructive focus-visible:ring-destructive' : ''}
            />
            {emailInvalid && <p className="text-[11px] text-destructive mt-1">Enter a valid email address</p>}
          </div>
          <Input placeholder="Phone" value={data.phone} onChange={e => store.updateField('phone', e.target.value)} />
          <Input placeholder="City, State" value={data.location} onChange={e => store.updateField('location', e.target.value)} />
          <Input placeholder="LinkedIn (optional)" value={data.linkedin} onChange={e => store.updateField('linkedin', e.target.value)} />
        </div>
      </FormCard>

      {/* Summary */}
      <FormCard
        icon={<Sparkles size={16} className="text-primary" />}
        title="Professional Summary"
        action={<AiButton onClick={enhanceSummary} loading={aiLoading.summary}>AI Enhance</AiButton>}
      >
        <Textarea
          placeholder="Write 2-3 lines about yourself, or use AI to generate one..."
          rows={4}
          value={data.summary}
          onChange={e => store.updateField('summary', e.target.value)}
        />
      </FormCard>

      {/* Experience */}
      <FormCard icon={<Briefcase size={16} className="text-primary" />} title="Work Experience">
        {data.experiences.map(exp => (
          <div key={exp.id} className="bg-secondary border border-border rounded-lg p-4 mb-3 relative">
            <button onClick={() => store.removeExperience(exp.id)} className="absolute top-3 right-3 text-muted-foreground hover:text-aiq-red transition-colors">
              <X size={14} />
            </button>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-2">
              <Input placeholder="Job Title" value={exp.title} onChange={e => store.updateExperience(exp.id, 'title', e.target.value)} />
              <Input placeholder="Company" value={exp.company} onChange={e => store.updateExperience(exp.id, 'company', e.target.value)} />
              <Input placeholder="From (Jan 2022)" value={exp.from} onChange={e => store.updateExperience(exp.id, 'from', e.target.value)} />
              <Input placeholder="To (Present)" value={exp.to} onChange={e => store.updateExperience(exp.id, 'to', e.target.value)} />
            </div>
            <Textarea placeholder="Key responsibilities & achievements..." rows={3} value={exp.desc} onChange={e => store.updateExperience(exp.id, 'desc', e.target.value)} />
          </div>
        ))}
        <button onClick={store.addExperience} className="w-full flex items-center justify-center gap-1.5 text-muted-foreground border border-dashed border-border rounded-lg py-2.5 text-sm hover:border-primary hover:text-primary transition-all mt-2">
          <Plus size={16} /> Add Experience
        </button>
      </FormCard>

      {/* Education */}
      <FormCard icon={<GraduationCap size={16} className="text-primary" />} title="Education">
        {data.education.map(edu => (
          <div key={edu.id} className="bg-secondary border border-border rounded-lg p-4 mb-3 relative">
            <button onClick={() => store.removeEducation(edu.id)} className="absolute top-3 right-3 text-muted-foreground hover:text-aiq-red transition-colors">
              <X size={14} />
            </button>
            <Input placeholder="School / University" value={edu.school} onChange={e => store.updateEducation(edu.id, 'school', e.target.value)} className="mb-2" />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <Input placeholder="Degree (B.Tech)" value={edu.degree} onChange={e => store.updateEducation(edu.id, 'degree', e.target.value)} />
              <Input placeholder="Field (Computer Science)" value={edu.field} onChange={e => store.updateEducation(edu.id, 'field', e.target.value)} />
            </div>
            <Input placeholder="Year (2023)" value={edu.year} onChange={e => store.updateEducation(edu.id, 'year', e.target.value)} className="mt-2" />
          </div>
        ))}
        <button onClick={store.addEducation} className="w-full flex items-center justify-center gap-1.5 text-muted-foreground border border-dashed border-border rounded-lg py-2.5 text-sm hover:border-primary hover:text-primary transition-all mt-2">
          <Plus size={16} /> Add Education
        </button>
      </FormCard>

      {/* Skills */}
      <FormCard
        icon={<Zap size={16} className="text-primary" />}
        title="Skills"
        action={<AiButton onClick={suggestSkills} loading={aiLoading.skills}>AI Suggest</AiButton>}
      >
        <Input placeholder="Type a skill and press Enter" onKeyDown={handleSkillKey} />
        {data.skills.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-3">
            {data.skills.map((s, i) => (
              <span key={i} className="inline-flex items-center gap-1 bg-primary/10 border border-primary/25 text-primary px-3 py-1 rounded-full text-xs font-medium">
                {s}
                <button onClick={() => store.removeSkill(i)} className="opacity-50 hover:opacity-100 text-[11px]">✕</button>
              </span>
            ))}
          </div>
        )}
      </FormCard>

      {/* Job Description */}
      <FormCard icon={<Target size={16} className="text-primary" />} title="Job Description (for ATS)">
        <Textarea
          placeholder="Paste the job description — AI will optimize your resume for it..."
          rows={4}
          value={data.jobDesc}
          onChange={e => store.updateField('jobDesc', e.target.value)}
        />
      </FormCard>
    </div>
  );
}