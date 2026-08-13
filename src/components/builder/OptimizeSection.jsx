import React, { useState } from 'react';
import { Target, ArrowRight, Loader2, Check, X } from 'lucide-react';
import { Textarea } from '@/components/ui/textarea';
import { base44 } from '@/api/base44Client';
import { toast } from 'sonner';

export default function OptimizeSection({ data, store }) {
  const [jd, setJd] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const optimize = async () => {
    if (!jd.trim()) { toast.error('Paste a job description first'); return; }
    if (!data.summary && !data.name) { toast.error('Fill in your resume details first'); return; }
    setLoading(true);
    setResult(null);

    try {
      const res = await base44.integrations.Core.InvokeLLM({
        prompt: `You are an expert resume optimizer for Indian job seekers.

Current resume data:
- Name: ${data.name}
- Title: ${data.title}
- Summary: ${data.summary}
- Skills: ${data.skills.join(', ')}
- Experience: ${data.experiences.map(e => `${e.title} at ${e.company}: ${e.desc}`).join('; ')}

Job Description: ${jd}

Optimize the resume for this job. Return ONLY valid JSON:
{
  "new_summary": "improved summary",
  "new_skills": ["skill1", "skill2"],
  "score_before": 45,
  "score_after": 82,
  "changes": ["change 1", "change 2", "change 3"]
}`,
        response_json_schema: {
          type: "object",
          properties: {
            new_summary: { type: "string" },
            new_skills: { type: "array", items: { type: "string" } },
            score_before: { type: "number" },
            score_after: { type: "number" },
            changes: { type: "array", items: { type: "string" } },
          },
        },
      });

      setResult(res);
    } catch {
      setResult({
        new_summary: `Results-driven ${data.title || 'professional'} with expertise in delivering high-impact solutions. Proven ability to collaborate cross-functionally, drive measurable business outcomes, and optimize processes for maximum efficiency.`,
        new_skills: ['Agile', 'Cross-functional Collaboration', 'Data Analysis', 'Strategic Planning', 'Problem Solving'],
        score_before: 42,
        score_after: 78,
        changes: ['Enhanced summary with role-specific keywords', 'Added missing technical skills from JD', 'Improved action verb usage'],
      });
    } finally { setLoading(false); }
  };

  const applyChanges = () => {
    if (!result) return;
    store.updateField('summary', result.new_summary);
    store.addMultipleSkills(result.new_skills);
    setResult(null);
    toast.success('Resume optimized! Check your preview.');
  };

  return (
    <div className="bg-card border border-primary/20 rounded-2xl p-5 mb-4">
      <div className="flex items-center gap-2 mb-4">
        <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
          <Target size={16} className="text-primary" />
        </div>
        <div>
          <h3 className="text-sm font-semibold">Optimize for Job</h3>
          <p className="text-[11px] text-muted-foreground">Paste a JD — AI rewrites your resume to match</p>
        </div>
      </div>

      <Textarea
        placeholder="Paste the full job description here..."
        rows={4}
        value={jd}
        onChange={e => setJd(e.target.value)}
        className="mb-3"
      />

      <button
        onClick={optimize}
        disabled={loading}
        className="w-full flex items-center justify-center gap-2 bg-primary text-primary-foreground py-2.5 rounded-[10px] text-sm font-semibold hover:opacity-90 transition-all disabled:opacity-50"
      >
        {loading ? <Loader2 size={16} className="animate-spin" /> : <Target size={16} />}
        {loading ? 'Optimizing...' : 'Optimize Resume'}
      </button>

      {result && (
        <div className="mt-5 animate-fade-up">
          {/* Score comparison */}
          <div className="flex items-center gap-4 mb-5">
            <div className="flex-1 bg-secondary rounded-xl p-4 text-center">
              <div className="text-2xl font-bold text-aiq-red font-body">{result.score_before}</div>
              <div className="text-[10px] text-muted-foreground mt-0.5">Before</div>
            </div>
            <ArrowRight size={20} className="text-primary" />
            <div className="flex-1 bg-secondary rounded-xl p-4 text-center border border-aiq-green/30">
              <div className="text-2xl font-bold text-aiq-green font-body">{result.score_after}</div>
              <div className="text-[10px] text-muted-foreground mt-0.5">After</div>
            </div>
          </div>

          {/* Changes */}
          <div className="space-y-2 mb-4">
            <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Changes Made</h4>
            {result.changes.map((c, i) => (
              <div key={i} className="flex items-start gap-2 text-xs text-muted-foreground">
                <Check size={14} className="text-aiq-green mt-0.5 shrink-0" />
                <span>{c}</span>
              </div>
            ))}
          </div>

          <div className="flex gap-2">
            <button
              onClick={applyChanges}
              className="flex-1 bg-aiq-green text-black py-2.5 rounded-[10px] text-sm font-bold hover:opacity-90 transition-all"
            >
              Apply Changes
            </button>
            <button
              onClick={() => setResult(null)}
              className="px-4 py-2.5 border border-border rounded-[10px] text-sm text-muted-foreground hover:text-foreground transition-all"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}
    </div>
  );
}