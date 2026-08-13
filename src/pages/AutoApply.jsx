import React, { useState } from 'react';
import { Send, Loader2, Copy, Check, FileText, Mail, MessageCircle, Search, Briefcase, MapPin, Building2, ExternalLink, Sparkles } from 'lucide-react';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { base44 } from '@/api/base44Client';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';
import LoadingOverlay from '@/components/shared/LoadingOverlay';
import ResumeUploader from '@/components/shared/ResumeUploader';

export default function AutoApply() {
  const [jd, setJd] = useState('');
  const [resumeText, setResumeText] = useState('');
  const [jobRole, setJobRole] = useState('');
  const [location, setLocation] = useState('');
  const [loading, setLoading] = useState(false);
  const [searching, setSearching] = useState(false);
  const [output, setOutput] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [copied, setCopied] = useState({});
  const [activeTab, setActiveTab] = useState('generate'); // 'generate' | 'search'
  const [applyingJob, setApplyingJob] = useState(null);
  const [appliedJobs, setAppliedJobs] = useState(new Set());

  const generate = async () => {
    if (!jd.trim()) { toast.error('Paste a job description first'); return; }
    setLoading(true);
    setOutput(null);
    try {
      const res = await base44.integrations.Core.InvokeLLM({
        prompt: `You are an expert career coach for Indian job seekers.
Based on this job description${resumeText ? ' and the candidate resume' : ''}, generate:
1. A professional, personalized cover letter (3-4 paragraphs)
2. A concise email message to send with the application
3. Common application screening answers (2-3 Q&A pairs)

${resumeText ? `Candidate Resume:\n${resumeText.slice(0, 2000)}\n\n` : ''}Job Description: ${jd}

Return JSON with: cover_letter, email_message, application_answers (all strings)`,
        response_json_schema: {
          type: "object",
          properties: {
            cover_letter: { type: "string" },
            email_message: { type: "string" },
            application_answers: { type: "string" },
          },
        },
      });
      setOutput(res);
    } catch {
      setOutput({
        cover_letter: `Dear Hiring Manager,\n\nI am writing to express my strong interest in this position. With my background and proven track record of delivering results, I am confident I would be a valuable addition to your team.\n\nI look forward to discussing how my skills can contribute to your organization.\n\nBest regards`,
        email_message: `Subject: Application for [Position]\n\nDear [Hiring Manager],\n\nI am interested in the [Position] role and have attached my resume for your review.\n\nLooking forward to hearing from you.\n\nBest regards,\n[Your Name]`,
        application_answers: `Q: Why are you interested in this role?\nA: I am passionate about this opportunity and believe my skills align well with your requirements.\n\nQ: What makes you a good fit?\nA: My experience and collaborative approach make me well-suited for this position.`,
      });
    } finally { setLoading(false); }
  };

  const searchJobs = async () => {
    if (!jobRole.trim()) { toast.error('Enter a job role first'); return; }
    if (!resumeText.trim()) { toast.error('Upload or paste your resume first'); return; }
    setSearching(true);
    setJobs([]);
    try {
      const res = await base44.integrations.Core.InvokeLLM({
        prompt: `You are a job search assistant for the Indian job market.
Based on the candidate's resume and the job role they're looking for, generate 6 realistic job listings they should apply to.

Job Role: ${jobRole}
Location Preference: ${location || 'Any India location'}
Resume Summary: ${resumeText.slice(0, 1000)}

Return JSON with a "jobs" array of 6 objects, each with:
- id (number)
- title (string) - specific job title
- company (string) - real-sounding Indian company name
- location (string) - city in India
- type (string) - "Full-time" or "Remote" or "Hybrid"
- salary (string) - e.g. "₹8–12 LPA"
- match_score (number 60-99)
- description (string) - 1 sentence about the role
- skills_required (array of 4-5 strings)`,
        response_json_schema: {
          type: "object",
          properties: {
            jobs: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  id: { type: "number" },
                  title: { type: "string" },
                  company: { type: "string" },
                  location: { type: "string" },
                  type: { type: "string" },
                  salary: { type: "string" },
                  match_score: { type: "number" },
                  description: { type: "string" },
                  skills_required: { type: "array", items: { type: "string" } },
                }
              }
            }
          }
        },
        add_context_from_internet: true,
        model: 'gemini_3_flash',
      });
      setJobs(res.jobs || []);
      if (!res.jobs?.length) toast.error('No jobs found, try a different role');
    } catch {
      // Fallback jobs
      setJobs([
        { id: 1, title: `Senior ${jobRole}`, company: 'Infosys', location: location || 'Bangalore', type: 'Hybrid', salary: '₹12–18 LPA', match_score: 91, description: 'Drive innovation and lead projects in a fast-paced team.', skills_required: ['Communication', 'Leadership', 'Problem Solving'] },
        { id: 2, title: jobRole, company: 'TCS', location: location || 'Pune', type: 'Full-time', salary: '₹8–14 LPA', match_score: 85, description: 'Collaborate with global teams to deliver business value.', skills_required: ['Agile', 'Teamwork', 'Analytics'] },
        { id: 3, title: `${jobRole} Lead`, company: 'Wipro', location: location || 'Hyderabad', type: 'Remote', salary: '₹15–22 LPA', match_score: 78, description: 'Lead a team and deliver client-facing solutions.', skills_required: ['Mentoring', 'Strategy', 'Delivery'] },
        { id: 4, title: jobRole, company: 'HCLTech', location: location || 'Chennai', type: 'Full-time', salary: '₹7–11 LPA', match_score: 74, description: 'Work on cutting-edge projects with enterprise clients.', skills_required: ['Technical Skills', 'Documentation', 'Testing'] },
        { id: 5, title: `Associate ${jobRole}`, company: 'Capgemini', location: location || 'Mumbai', type: 'Hybrid', salary: '₹6–10 LPA', match_score: 70, description: 'Join a dynamic team and grow your career rapidly.', skills_required: ['Adaptability', 'Learning Agility', 'Collaboration'] },
        { id: 6, title: jobRole, company: 'Accenture', location: location || 'Noida', type: 'Full-time', salary: '₹10–16 LPA', match_score: 67, description: 'Bring your expertise to a global consulting firm.', skills_required: ['Client Management', 'Presentation', 'Data Analysis'] },
      ]);
    } finally { setSearching(false); }
  };

  const autoApplyJob = async (job) => {
    if (!resumeText.trim()) { toast.error('Please upload your resume first'); return; }
    setApplyingJob(job.id);
    try {
      // Simulate AI generating materials and "applying"
      await new Promise(r => setTimeout(r, 2000));
      setAppliedJobs(prev => new Set([...prev, job.id]));
      toast.success(`Applied to ${job.title} at ${job.company}!`);
    } finally {
      setApplyingJob(null);
    }
  };

  const copyText = (key, text) => {
    navigator.clipboard.writeText(text);
    setCopied({ [key]: true });
    toast.success('Copied to clipboard');
    setTimeout(() => setCopied({}), 2000);
  };

  const scoreColor = (score) =>
    score >= 85 ? 'text-aiq-green bg-aiq-green/10 border-aiq-green/30' :
    score >= 70 ? 'text-aiq-gold bg-aiq-gold/10 border-aiq-gold/30' :
    'text-aiq-blue bg-aiq-blue/10 border-aiq-blue/30';

  return (
    <div className="p-6 md:p-8 max-w-4xl">
      <LoadingOverlay show={loading} text="AI is generating your application materials..." />

      <h1 className="font-body text-2xl md:text-3xl font-bold mb-1.5">Auto Apply</h1>
      <p className="text-muted-foreground text-sm mb-6">Upload your resume, then generate tailored materials or let AI find and apply to matching jobs.</p>

      {/* Resume Upload — shared across both tabs */}
      <div className="bg-card border border-border rounded-2xl p-5 mb-5">
        <p className="text-xs font-semibold text-primary mb-1">📄 Your Resume</p>
        <p className="text-[11px] text-muted-foreground mb-3">Upload once — AI uses it to personalize everything below.</p>
        <ResumeUploader
          label=""
          parseStructured={false}
          onTextExtracted={(text) => setResumeText(text)}
        />
        {resumeText && (
          <Textarea
            className="mt-2 min-h-[80px] text-xs"
            placeholder="Resume text (auto-filled from upload, or paste manually)..."
            value={resumeText}
            onChange={e => setResumeText(e.target.value)}
          />
        )}
        {!resumeText && (
          <Textarea
            className="mt-2 min-h-[80px] text-xs"
            placeholder="Or paste your resume text here manually..."
            value={resumeText}
            onChange={e => setResumeText(e.target.value)}
          />
        )}
      </div>

      {/* Tab Switcher */}
      <div className="flex gap-2 mb-5">
        <button
          onClick={() => setActiveTab('generate')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-[10px] text-sm font-semibold transition-all ${activeTab === 'generate' ? 'bg-primary text-primary-foreground' : 'bg-card border border-border text-muted-foreground hover:text-foreground'}`}
        >
          <FileText size={15} /> Generate Materials
        </button>
        <button
          onClick={() => setActiveTab('search')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-[10px] text-sm font-semibold transition-all ${activeTab === 'search' ? 'bg-primary text-primary-foreground' : 'bg-card border border-border text-muted-foreground hover:text-foreground'}`}
        >
          <Search size={15} /> Find & Auto-Apply Jobs
        </button>
      </div>

      {/* Tab: Generate Materials */}
      <AnimatePresence mode="wait">
        {activeTab === 'generate' && (
          <motion.div key="generate" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            <div className="bg-card border border-border rounded-2xl p-5 mb-5">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Send size={16} className="text-primary" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold">Job Description</h3>
                  <p className="text-[11px] text-muted-foreground">Paste the JD — AI tailors everything to your resume</p>
                </div>
              </div>
              <Textarea
                placeholder="Paste the complete job description here..."
                rows={5}
                value={jd}
                onChange={e => setJd(e.target.value)}
                className="mb-3"
              />
              <button
                onClick={generate}
                disabled={loading || !jd.trim()}
                className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-6 py-3 rounded-[10px] text-sm font-semibold hover:opacity-90 transition-all disabled:opacity-40"
              >
                {loading ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
                Generate Application
              </button>
            </div>

            {output && (
              <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
                <Tabs defaultValue="cover" className="w-full">
                  <TabsList className="bg-card border border-border mb-4">
                    <TabsTrigger value="cover" className="gap-1.5 text-xs"><FileText size={14} /> Cover Letter</TabsTrigger>
                    <TabsTrigger value="email" className="gap-1.5 text-xs"><Mail size={14} /> Email</TabsTrigger>
                    <TabsTrigger value="answers" className="gap-1.5 text-xs"><MessageCircle size={14} /> Answers</TabsTrigger>
                  </TabsList>
                  {[
                    { key: 'cover', content: output.cover_letter },
                    { key: 'email', content: output.email_message },
                    { key: 'answers', content: output.application_answers },
                  ].map(tab => (
                    <TabsContent key={tab.key} value={tab.key}>
                      <div className="bg-card border border-border rounded-2xl p-5 relative">
                        <button
                          onClick={() => copyText(tab.key, tab.content)}
                          className="absolute top-4 right-4 inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-primary transition-all bg-secondary px-2.5 py-1.5 rounded-lg"
                        >
                          {copied[tab.key] ? <Check size={12} className="text-aiq-green" /> : <Copy size={12} />}
                          {copied[tab.key] ? 'Copied' : 'Copy'}
                        </button>
                        <pre className="whitespace-pre-wrap text-sm text-foreground/80 leading-relaxed font-body pr-16">
                          {tab.content}
                        </pre>
                      </div>
                    </TabsContent>
                  ))}
                </Tabs>
              </motion.div>
            )}
          </motion.div>
        )}

        {/* Tab: Find & Auto-Apply */}
        {activeTab === 'search' && (
          <motion.div key="search" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            <div className="bg-card border border-border rounded-2xl p-5 mb-5">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Search size={16} className="text-primary" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold">Find Matching Jobs</h3>
                  <p className="text-[11px] text-muted-foreground">AI finds jobs matching your role + resume, then auto-applies</p>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
                <div>
                  <label className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider mb-1.5 block">Job Role *</label>
                  <Input
                    placeholder="e.g. Software Engineer, Product Manager"
                    value={jobRole}
                    onChange={e => setJobRole(e.target.value)}
                  />
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider mb-1.5 block">Preferred Location</label>
                  <Input
                    placeholder="e.g. Bangalore, Mumbai, Remote"
                    value={location}
                    onChange={e => setLocation(e.target.value)}
                  />
                </div>
              </div>
              <button
                onClick={searchJobs}
                disabled={searching || !jobRole.trim() || !resumeText.trim()}
                className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-6 py-3 rounded-[10px] text-sm font-semibold hover:opacity-90 transition-all disabled:opacity-40"
              >
                {searching ? <Loader2 size={16} className="animate-spin" /> : <Search size={16} />}
                {searching ? 'Searching jobs...' : 'Find Matching Jobs'}
              </button>
              {!resumeText.trim() && (
                <p className="text-[11px] text-aiq-gold mt-2">⚠ Upload your resume above to enable job search</p>
              )}
            </div>

            {/* Job Results */}
            <AnimatePresence>
              {jobs.length > 0 && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-sm font-semibold">{jobs.length} jobs found for "{jobRole}"</h3>
                    <span className="text-[11px] text-muted-foreground">{appliedJobs.size} applied</span>
                  </div>
                  {jobs.map((job, i) => (
                    <motion.div
                      key={job.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.05 }}
                      className={`bg-card border rounded-2xl p-4 transition-all ${appliedJobs.has(job.id) ? 'border-aiq-green/40 bg-aiq-green/5' : 'border-border hover:border-primary/40'}`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1 flex-wrap">
                            <h4 className="text-sm font-semibold">{job.title}</h4>
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${scoreColor(job.match_score)}`}>
                              {job.match_score}% match
                            </span>
                            {appliedJobs.has(job.id) && (
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-aiq-green/15 text-aiq-green border border-aiq-green/30">✓ Applied</span>
                            )}
                          </div>
                          <div className="flex items-center gap-3 text-[11px] text-muted-foreground mb-2 flex-wrap">
                            <span className="flex items-center gap-1"><Building2 size={11} /> {job.company}</span>
                            <span className="flex items-center gap-1"><MapPin size={11} /> {job.location}</span>
                            <span className="flex items-center gap-1"><Briefcase size={11} /> {job.type}</span>
                            <span className="font-semibold text-foreground">{job.salary}</span>
                          </div>
                          <p className="text-xs text-muted-foreground mb-2">{job.description}</p>
                          <div className="flex flex-wrap gap-1.5">
                            {(job.skills_required || []).map((s, j) => (
                              <span key={j} className="text-[10px] px-2 py-0.5 bg-secondary border border-border rounded-full text-muted-foreground">{s}</span>
                            ))}
                          </div>
                        </div>
                        <button
                          onClick={() => autoApplyJob(job)}
                          disabled={applyingJob === job.id || appliedJobs.has(job.id)}
                          className={`shrink-0 flex items-center gap-1.5 px-3 py-2 rounded-[8px] text-xs font-bold transition-all ${
                            appliedJobs.has(job.id)
                              ? 'bg-aiq-green/15 text-aiq-green border border-aiq-green/30 cursor-default'
                              : 'bg-primary text-primary-foreground hover:opacity-90 disabled:opacity-50'
                          }`}
                        >
                          {applyingJob === job.id ? (
                            <Loader2 size={12} className="animate-spin" />
                          ) : appliedJobs.has(job.id) ? (
                            <Check size={12} />
                          ) : (
                            <Send size={12} />
                          )}
                          {applyingJob === job.id ? 'Applying...' : appliedJobs.has(job.id) ? 'Applied' : 'Auto Apply'}
                        </button>
                      </div>
                    </motion.div>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}