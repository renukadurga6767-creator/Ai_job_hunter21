import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Radar, Loader2, Sparkles, Zap, TrendingUp, AlertTriangle, CheckCircle2, XCircle, FileSearch, ArrowRight, Activity, Target } from 'lucide-react';
import { Textarea } from '@/components/ui/textarea';
import { base44 } from '@/api/base44Client';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import ResumeUploader from '@/components/shared/ResumeUploader';
import RadialGauge from '@/components/ats/RadialGauge';

// ── Real-time local ATS engine ───────────────────────────────────
const STOP = new Set([
  'the','and','for','are','with','this','that','have','from','will','your','you','our','their','them','they',
  'must','should','good','work','working','looking','join','role','team','teams','ability','strong','excellent',
  'plus','etc','able','including','using','used','uses','use','skills','skill','requirements','requirement',
  'preferred','qualifications','experience','responsible','duties','help','may','also','well','year','years',
  'degree','candidate','candidates','hire','hiring','job','jobs','position','positions','full','time','part',
  'remote','office','based','location','company','companies','apply','application','applications','please',
  'submit','send','via','would','could','can','cannot','one','two','three','all','any','some','such','as',
  'like','than','then','these','those','here','there','where','when','why','how','what','who','whom','which',
  'either','neither','both','each','every','other','another','more','most','less','least','very','just','over',
  'into','onto','upon','within','without','across','after','before','during','while','about','above','below',
  'between','through','under','against','toward','towards','per','among','along','behind','beyond','off','out',
]);

const ACTION_VERBS = [
  'led','built','created','designed','developed','implemented','launched','improved','increased','reduced',
  'optimized','automated','managed','drove','delivered','shipped','architected','spearheaded','achieved',
  'won','engineered','streamlined','orchestrated','scaled','migrated','mentored','analyzed','researched',
];

const SECTIONS = [
  { name: 'Contact', re: /(@|phone|mobile|\+91|\d{10}|\b\d{3}[-.\s]\d{3,4}[-.\s]\d{4})/i },
  { name: 'Experience', re: /(experience|employment|work history|intern|internship)/i },
  { name: 'Education', re: /(education|university|college|b\.?\s?tech|m\.?\s?tech|bachelor|master|degree|cgpa|gpa)/i },
  { name: 'Skills', re: /(skills|technologies|tools|frameworks|languages|proficient|expertise)/i },
  { name: 'Projects', re: /(project|projects|built|developed|deployed|prototype)/i },
];

function computeLiveScore(resume, jd) {
  if (!resume.trim() || !jd.trim()) return null;
  const r = resume.toLowerCase();
  const j = jd.toLowerCase();

  // Keyword extraction from JD (frequency-weighted)
  const jdWords = (j.match(/\b[a-z][a-z0-9+#.]{2,}\b/g) || []);
  const freq = {};
  jdWords.forEach((w) => {
    if (!STOP.has(w) && w.length >= 3) freq[w] = (freq[w] || 0) + 1;
  });
  const topKw = Object.keys(freq).sort((a, b) => freq[b] - freq[a]).slice(0, 25);
  const rWords = new Set((r.match(/\b[a-z][a-z0-9+#.]{2,}\b/g) || []));
  const matched = topKw.filter((k) => rWords.has(k));
  const missing = topKw.filter((k) => !rWords.has(k));
  const keywordScore = topKw.length ? (matched.length / topKw.length) * 100 : 0;

  // Section coverage
  const sectionHits = SECTIONS.filter((s) => s.re.test(r)).map((s) => s.name);
  const sectionScore = (sectionHits.length / SECTIONS.length) * 100;

  // Impact — quantifiable achievements
  const nums = (resume.match(/(\d+%|\$\s?\d|\d{2,}\+?|rs\.?\s?\d+|\d+x)/gi) || []).length;
  const impactScore = Math.min(100, nums * 12);

  // Action verbs
  const verbHits = ACTION_VERBS.filter((v) => new RegExp('\\b' + v + '\\b').test(r));
  const verbScore = Math.min(100, verbHits.length * 14);

  // Length
  const wc = resume.trim().split(/\s+/).filter(Boolean).length;
  let lengthScore = 100;
  if (wc < 150) lengthScore = (wc / 150) * 100;
  else if (wc > 900) lengthScore = Math.max(40, 100 - (wc - 900) / 20);

  const score = Math.round(
    keywordScore * 0.40 +
    sectionScore * 0.20 +
    impactScore * 0.18 +
    verbScore * 0.12 +
    lengthScore * 0.10
  );

  return {
    score: Math.max(5, Math.min(99, score)),
    metrics: {
      keyword: Math.round(keywordScore),
      section: Math.round(sectionScore),
      impact: Math.round(impactScore),
      verbs: Math.round(verbScore),
      length: Math.round(lengthScore),
    },
    matched: matched.slice(0, 14),
    missing: missing.slice(0, 14),
    sectionHits,
    wordCount: wc,
  };
}

// ── Metric bar ───────────────────────────────────────────────────
function MetricBar({ icon, label, value, color }) {
  return (
    <div className="mb-3.5 last:mb-0">
      <div className="flex items-center justify-between mb-1.5">
        <span className="flex items-center gap-1.5 text-[11px] font-semibold text-muted-foreground">
          {icon}{label}
        </span>
        <span className="text-[11px] font-mono font-bold" style={{ color }}>{value}%</span>
      </div>
      <div className="h-1.5 bg-background rounded-full overflow-hidden">
        <motion.div
          className="h-full rounded-full"
          style={{ background: color }}
          initial={{ width: 0 }}
          animate={{ width: `${value}%` }}
          transition={{ type: 'spring', stiffness: 90, damping: 18 }}
        />
      </div>
    </div>
  );
}

// ── Main Page ─────────────────────────────────────────────────────
export default function AtsAnalyzer() {
  const [resume, setResume] = useState('');
  const [jd, setJd] = useState('');
  const [live, setLive] = useState(null);
  const [deepLoading, setDeepLoading] = useState(false);
  const [deep, setDeep] = useState(null);
  const debounceRef = useRef(null);

  // Real-time debounced scoring
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      setLive(computeLiveScore(resume, jd));
    }, 350);
    return () => { if (debounceRef.current) clearTimeout(debounceRef.current); };
  }, [resume, jd]);

  const canAnalyze = useMemo(() => resume.trim().length > 30 && jd.trim().length > 30, [resume, jd]);

  const deepScan = async () => {
    if (!canAnalyze) return;
    setDeepLoading(true);
    setDeep(null);
    try {
      const raw = await base44.integrations.Core.InvokeLLM({
        prompt: `You are an expert ATS analyst for the Indian job market.
Analyze the resume against the job description and return ONLY valid JSON:
{"score":72,"grade":"Good Match","summary":"2 sentence summary.","found_keywords":["Python","SQL"],"missing_keywords":["Docker","AWS"],"suggestions":["Add measurable achievements","Include cloud skills"]}

RESUME:
${resume}

JOB DESCRIPTION:
${jd}`,
        response_json_schema: {
          type: 'object',
          properties: {
            score: { type: 'number' },
            grade: { type: 'string' },
            summary: { type: 'string' },
            found_keywords: { type: 'array', items: { type: 'string' } },
            missing_keywords: { type: 'array', items: { type: 'string' } },
            suggestions: { type: 'array', items: { type: 'string' } },
          },
        },
      });
      setDeep(raw);
    } catch {
      setDeep({
        score: live?.score || 50,
        grade: live?.score >= 70 ? 'Good Match' : live?.score >= 50 ? 'Average' : 'Needs Work',
        summary: `Live scan shows a ${live?.score || 50}% compatibility. Focus on the missing keywords below.`,
        found_keywords: live?.matched?.map((w) => w[0].toUpperCase() + w.slice(1)) || [],
        missing_keywords: live?.missing?.map((w) => w[0].toUpperCase() + w.slice(1)) || [],
        suggestions: [
          'Add measurable achievements (e.g. "Increased performance by 30%")',
          'Include missing keywords naturally in context',
          'Use standard section headings (Experience, Education, Skills)',
          'Start bullet points with strong action verbs',
        ],
      });
    } finally {
      setDeepLoading(false);
    }
  };

  const gaugeColor = (s) =>
    s >= 70 ? '#3ecf8e' : s >= 50 ? '#f5c842' : s >= 30 ? '#ff7b4f' : '#ff5c5c';

  return (
    <div className="relative min-h-full">
      {/* Ambient background */}
      <div className="pointer-events-none fixed inset-0 -z-10 opacity-60"
        style={{ background: 'radial-gradient(ellipse 60% 40% at 80% 0%, rgba(124,108,248,0.12), transparent 60%), radial-gradient(ellipse 50% 40% at 10% 100%, rgba(62,207,142,0.08), transparent 60%)' }} />

      {/* Header */}
      <div className="px-6 md:px-8 pt-7 pb-4">
        <div className="flex items-center gap-2.5 mb-1">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center"
            style={{ background: 'linear-gradient(135deg,hsl(248,90%,70%),#3ecf8e)', boxShadow: '0 0 18px rgba(124,108,248,0.35)' }}>
            <Radar size={18} color="#fff" />
          </div>
          <div>
            <h1 className="font-heading text-2xl md:text-[28px] font-bold tracking-tight leading-none">ATS Intelligence Scanner</h1>
            <p className="text-[11px] font-mono text-muted-foreground tracking-wider mt-1">REAL-TIME COMPATIBILITY ANALYSIS · v2.0</p>
          </div>
        </div>
      </div>

      <div className="px-6 md:px-8 pb-10 grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-5">
        {/* LEFT — Inputs */}
        <div className="space-y-4">
          {/* Resume panel */}
          <div className="bg-card border border-border rounded-2xl overflow-hidden">
            <div className="flex items-center justify-between px-4 py-2.5 border-b border-border bg-secondary/40">
              <span className="flex items-center gap-2 text-xs font-semibold">
                <FileSearch size={13} className="text-primary" /> RESUME INPUT
              </span>
              {live?.wordCount > 0 && (
                <span className="text-[10px] font-mono text-muted-foreground">{live.wordCount} words</span>
              )}
            </div>
            <div className="p-4">
              <ResumeUploader label="" parseStructured={false} onTextExtracted={(t) => setResume(t)} />
              <Textarea
                className="mt-3 min-h-[180px] text-xs font-mono"
                placeholder="Paste your resume text here, or upload above..."
                value={resume}
                onChange={(e) => setResume(e.target.value)}
              />
            </div>
          </div>

          {/* JD panel */}
          <div className="bg-card border border-border rounded-2xl overflow-hidden">
            <div className="flex items-center justify-between px-4 py-2.5 border-b border-border bg-secondary/40">
              <span className="flex items-center gap-2 text-xs font-semibold">
                <Target size={13} className="text-aiq-gold" /> JOB DESCRIPTION
              </span>
              {jd.trim() && (
                <span className="text-[10px] font-mono text-aiq-gold">● LOCKED ON</span>
              )}
            </div>
            <div className="p-4">
              <Textarea
                className="min-h-[180px] text-xs font-mono"
                placeholder="Paste the job description you're targeting..."
                value={jd}
                onChange={(e) => setJd(e.target.value)}
              />
            </div>
          </div>

          {/* Deep scan button + results */}
          <div className="bg-card border border-border rounded-2xl p-4">
            <div className="flex items-center justify-between flex-wrap gap-3">
              <div>
                <h3 className="text-sm font-semibold flex items-center gap-1.5">
                  <Sparkles size={14} className="text-primary" /> Deep AI Scan
                </h3>
                <p className="text-[11px] text-muted-foreground mt-0.5">Live score updates as you type. Run a deep scan for full AI breakdown.</p>
              </div>
              <button
                onClick={deepScan}
                disabled={deepLoading || !canAnalyze}
                className="inline-flex items-center gap-2 text-white px-5 py-2.5 rounded-lg text-sm font-semibold transition-all hover:opacity-90 disabled:opacity-40"
                style={{ background: 'linear-gradient(135deg,hsl(248,90%,70%),#a78bfa)', boxShadow: '0 0 16px rgba(124,108,248,0.3)' }}
              >
                {deepLoading ? <Loader2 size={15} className="animate-spin" /> : <Zap size={15} />}
                {deepLoading ? 'Scanning...' : 'Run Deep Scan'}
              </button>
            </div>

            <AnimatePresence>
              {deep && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mt-4 pt-4 border-t border-border space-y-4"
                >
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0"
                      style={{ background: `${gaugeColor(deep.score)}20`, color: gaugeColor(deep.score) }}>
                      <Activity size={18} />
                    </div>
                    <div>
                      <h4 className="text-sm font-semibold">{deep.grade}</h4>
                      <p className="text-xs text-muted-foreground leading-relaxed">{deep.summary}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <h5 className="text-[10px] font-bold uppercase tracking-wider text-aiq-green mb-2 flex items-center gap-1">
                        <CheckCircle2 size={11} /> Matched
                      </h5>
                      <div className="flex flex-wrap gap-1.5">
                        {(deep.found_keywords || []).map((k, i) => (
                          <span key={i} className="px-2 py-0.5 rounded-md text-[10px] bg-aiq-green/10 text-aiq-green border border-aiq-green/25">{k}</span>
                        ))}
                        {!deep.found_keywords?.length && <span className="text-[11px] text-muted-foreground">None detected</span>}
                      </div>
                    </div>
                    <div>
                      <h5 className="text-[10px] font-bold uppercase tracking-wider text-aiq-red mb-2 flex items-center gap-1">
                        <XCircle size={11} /> Missing
                      </h5>
                      <div className="flex flex-wrap gap-1.5">
                        {(deep.missing_keywords || []).map((k, i) => (
                          <span key={i} className="px-2 py-0.5 rounded-md text-[10px] bg-aiq-red/10 text-aiq-red border border-aiq-red/25">{k}</span>
                        ))}
                        {!deep.missing_keywords?.length && <span className="text-[11px] text-muted-foreground">All covered!</span>}
                      </div>
                    </div>
                  </div>

                  <div>
                    <h5 className="text-[10px] font-bold uppercase tracking-wider text-primary mb-2 flex items-center gap-1">
                      <AlertTriangle size={11} /> Recommendations
                    </h5>
                    <div className="space-y-1.5">
                      {(deep.suggestions || []).map((s, i) => (
                        <div key={i} className="flex items-start gap-2 text-xs text-muted-foreground">
                          <span className="text-primary shrink-0 mt-0.5">→</span>
                          <span>{s}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <Link
                    to="/builder"
                    className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded-lg text-xs font-semibold hover:opacity-90 transition-all"
                  >
                    Fix with AI <ArrowRight size={13} />
                  </Link>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* RIGHT — Live gauge + metrics (sticky) */}
        <div className="lg:sticky lg:top-4 self-start space-y-4">
          <div className="bg-card border border-border rounded-2xl p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-[10px] font-mono tracking-widest text-muted-foreground">LIVE SCORE</span>
              <span className="flex items-center gap-1 text-[10px] font-mono text-aiq-green">
                <span className="w-1.5 h-1.5 rounded-full bg-aiq-green animate-pulse" /> REAL-TIME
              </span>
            </div>

            <div className="flex justify-center my-2">
              {live ? (
                <RadialGauge score={live.score} />
              ) : (
                <div className="w-[220px] h-[220px] rounded-full border-2 border-dashed border-border flex items-center justify-center text-center px-6">
                  <span className="text-[11px] text-muted-foreground font-mono leading-relaxed">
                    Awaiting input...
                    <br />Paste resume + JD to begin scan
                  </span>
                </div>
              )}
            </div>

            {/* Metrics */}
            {live && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-4 pt-4 border-t border-border">
                <MetricBar icon={<TrendingUp size={11} />} label="Keyword Match" value={live.metrics.keyword} color="#3ecf8e" />
                <MetricBar icon={<FileSearch size={11} />} label="Section Coverage" value={live.metrics.section} color="#5ca4ff" />
                <MetricBar icon={<Zap size={11} />} label="Impact / Metrics" value={live.metrics.impact} color="#f5c842" />
                <MetricBar icon={<Activity size={11} />} label="Action Verbs" value={live.metrics.verbs} color="#c084fc" />
                <MetricBar icon={<FileSearch size={11} />} label="Length Fit" value={live.metrics.length} color="#ff7b4f" />
              </motion.div>
            )}
          </div>

          {/* Quick keyword preview */}
          {live && (live.matched.length > 0 || live.missing.length > 0) && (
            <div className="bg-card border border-border rounded-2xl p-4">
              <h4 className="text-[10px] font-mono tracking-widest text-muted-foreground mb-3">KEYWORD RADAR</h4>
              {live.matched.length > 0 && (
                <div className="mb-3">
                  <span className="text-[10px] text-aiq-green font-semibold">HITS</span>
                  <div className="flex flex-wrap gap-1 mt-1.5">
                    {live.matched.map((k, i) => (
                      <span key={i} className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-aiq-green/10 text-aiq-green">{k}</span>
                    ))}
                  </div>
                </div>
              )}
              {live.missing.length > 0 && (
                <div>
                  <span className="text-[10px] text-aiq-red font-semibold">GAPS</span>
                  <div className="flex flex-wrap gap-1 mt-1.5">
                    {live.missing.map((k, i) => (
                      <span key={i} className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-aiq-red/10 text-aiq-red">{k}</span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}