import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FileText, BarChart3, Zap, Target, Shield, TrendingUp, Star, ArrowRight } from 'lucide-react';
import MagneticField from '@/components/landing/MagneticField';
import MagneticText from '@/components/landing/MagneticText';

const features = [
  { icon: FileText, title: 'AI Resume Builder', desc: '20+ ATS-ready templates. Just fill, AI enhances, download PDF.' },
  { icon: BarChart3, title: 'ATS Score Analyzer', desc: 'Instant score with keyword analysis and improvement tips.' },
  { icon: Target, title: 'Job Optimization', desc: 'Paste a JD — AI rewrites your resume to match perfectly.' },
  { icon: Zap, title: 'Auto Apply', desc: 'Generate cover letters, emails, and answers in seconds.' },
  { icon: Shield, title: 'Application Tracker', desc: 'Kanban board to track every job application status.' },
  { icon: TrendingUp, title: 'Score Improvement', desc: 'See before vs after — watch your ATS score jump.' },
];

function ScoreDemo() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-2xl">
      <div className="bg-card border border-border rounded-2xl p-6 text-center">
        <div className="w-20 h-20 rounded-full border-4 border-aiq-red mx-auto flex flex-col items-center justify-center mb-3">
          <span className="text-2xl font-bold text-aiq-red font-body">38</span>
          <span className="text-[9px] text-muted-foreground">/ 100</span>
        </div>
        <p className="text-sm font-semibold text-muted-foreground">Before ApplyIQ</p>
        <p className="text-xs text-muted-foreground mt-1">Missing keywords, weak summary</p>
      </div>
      <div className="bg-card border border-primary/30 rounded-2xl p-6 text-center shadow-lg shadow-primary/5">
        <div className="w-20 h-20 rounded-full border-4 border-aiq-green mx-auto flex flex-col items-center justify-center mb-3">
          <span className="text-2xl font-bold text-aiq-green font-body">87</span>
          <span className="text-[9px] text-muted-foreground">/ 100</span>
        </div>
        <p className="text-sm font-semibold text-foreground">After ApplyIQ</p>
        <p className="text-xs text-primary mt-1">Optimized + ATS-ready ✓</p>
      </div>
    </div>
  );
}

export default function Landing() {
  const heroRef = useRef(null);

  return (
    <div className="flex-1">
      {/* Hero with antigravity */}
      <section ref={heroRef} className="relative px-6 md:px-12 py-12 md:py-20 max-w-4xl overflow-visible">
        {/* Floating antigravity particles */}
        <MagneticField containerRef={heroRef} />

        {/* Glow blob */}
        <div className="absolute -top-20 -left-20 w-[420px] h-[420px] rounded-full pointer-events-none"
          style={{ background: 'radial-gradient(circle, rgba(124,108,248,0.08) 0%, transparent 70%)' }} />

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="relative z-10"
        >
          <MagneticText strength={10}>
            <div className="inline-flex items-center gap-1.5 bg-primary/10 border border-primary/25 text-primary px-3.5 py-1.5 rounded-full text-xs font-semibold mb-7 cursor-default">
              🇮🇳 Built for Indian Job Seekers
            </div>
          </MagneticText>

          <MagneticText strength={22} className="block">
            <h1 className="font-body text-4xl md:text-6xl font-bold leading-[1.08] tracking-tight mb-5 cursor-default">
              Get Hired Faster<br />
              <span className="text-primary">with AI</span>
            </h1>
          </MagneticText>

          <MagneticText strength={12}>
            <p className="text-muted-foreground text-base md:text-lg max-w-xl mb-9 leading-relaxed cursor-default">
              Get an instant ATS score, fix it with AI, and land more interviews on Naukri, LinkedIn & Internshala — all for ₹99/month.
            </p>
          </MagneticText>

          <div className="flex gap-3 flex-wrap">
            <MagneticText strength={20}>
              <Link to="/builder" className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-6 py-3 rounded-[10px] text-sm font-semibold hover:opacity-90 transition-all hover:-translate-y-0.5">
                <FileText size={16} />
                Build Resume
              </Link>
            </MagneticText>
            <MagneticText strength={20}>
              <Link to="/ats" className="inline-flex items-center gap-2 border border-border text-foreground px-6 py-3 rounded-[10px] text-sm font-medium hover:border-primary hover:text-primary transition-all">
                <BarChart3 size={16} />
                Check ATS Score
              </Link>
            </MagneticText>
          </div>
        </motion.div>

        {/* Stats */}
        <div className="relative z-10 flex gap-10 md:gap-14 mt-14 pt-9 border-t border-border flex-wrap">
          {[
            { num: '75%', text: 'resumes rejected by ATS before human sees them' },
            { num: '3x', text: 'more interviews with an optimized resume' },
            { num: '₹99', text: 'for unlimited scans — less than a meal' },
          ].map((s, i) => (
            <MagneticText key={i} strength={15}>
              <div>
                <span className="font-body text-3xl md:text-4xl font-bold text-primary block">{s.num}</span>
                <p className="text-xs text-muted-foreground max-w-[130px] mt-1">{s.text}</p>
              </div>
            </MagneticText>
          ))}
        </div>
      </section>

      {/* Demo Section */}
      <section className="px-6 md:px-12 py-12 md:py-16">
        <h2 className="font-body text-2xl md:text-3xl font-bold mb-2">See the Difference</h2>
        <p className="text-muted-foreground text-sm mb-8">Real results. Real improvement.</p>
        <ScoreDemo />
      </section>

      {/* Features */}
      <section className="px-6 md:px-12 py-12 md:py-16">
        <h2 className="font-body text-2xl md:text-3xl font-bold mb-2">Everything You Need</h2>
        <p className="text-muted-foreground text-sm mb-8">One platform for your entire job search.</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {features.map((f, i) => {
            const Icon = f.icon;
            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.08 }}
                className="group bg-card border border-border rounded-2xl p-5 hover:border-primary/40 transition-all duration-300 cursor-default"
                whileHover={{ y: -4, scale: 1.02 }}
              >
                <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center mb-3 group-hover:bg-primary/20 transition-colors">
                  <Icon size={18} className="text-primary" />
                </div>
                <h3 className="font-semibold text-sm mb-1">{f.title}</h3>
                <p className="text-xs text-muted-foreground leading-relaxed">{f.desc}</p>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* Pricing Preview */}
      <section className="px-6 md:px-12 py-12 md:py-16">
        <h2 className="font-body text-2xl md:text-3xl font-bold mb-2">Simple Pricing</h2>
        <p className="text-muted-foreground text-sm mb-6">No hidden fees. Built for India 🇮🇳</p>
        <div className="flex flex-wrap gap-4">
          {[
            { plan: 'Free', price: '₹0', desc: '3 ATS scans, 1 download' },
            { plan: 'Basic', price: '₹99/mo', desc: 'Unlimited + AI features', hot: true },
            { plan: 'Premium', price: '₹249/mo', desc: 'Everything + Auto Apply' },
          ].map((p, i) => (
            <motion.div
              key={i}
              whileHover={{ y: -3, scale: 1.03 }}
              className={`bg-card border rounded-2xl px-5 py-4 min-w-[160px] cursor-default ${p.hot ? 'border-primary shadow-lg shadow-primary/10' : 'border-border'}`}
            >
              <div className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">{p.plan}</div>
              <div className="font-body text-2xl font-bold mt-1">{p.price}</div>
              <p className="text-xs text-muted-foreground mt-1">{p.desc}</p>
            </motion.div>
          ))}
        </div>
        <Link to="/pricing" className="inline-flex items-center gap-1 text-primary text-sm font-medium mt-5 hover:gap-2 transition-all">
          See all plans <ArrowRight size={14} />
        </Link>
      </section>

      {/* Trust */}
      <section className="px-6 md:px-12 py-12 md:py-16 border-t border-border">
        <div className="flex items-center gap-6 flex-wrap text-muted-foreground text-xs">
          <div className="flex items-center gap-1"><Star size={14} className="text-aiq-gold fill-current" /> 4.8/5 by 2,400+ users</div>
          <div>🔒 No data sharing. Ever.</div>
          <div>⚡ Powered by advanced AI</div>
          <div>🇮🇳 Made for Naukri, LinkedIn, Internshala</div>
        </div>
      </section>
    </div>
  );
}