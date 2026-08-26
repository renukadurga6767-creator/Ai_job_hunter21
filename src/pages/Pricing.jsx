import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Check, X } from 'lucide-react';
import { toast } from 'sonner';

const plans = [
  {
    name: 'Free',
    price: '₹0',
    period: '',
    features: [
      { text: '3 ATS Scans', ok: true },
      { text: '1 Resume Download', ok: true },
      { text: '5 Application Tracks', ok: true },
      { text: 'AI Enhancement', ok: false },
      { text: 'Unlimited Scans', ok: false },
      { text: 'Auto Apply', ok: false },
    ],
    cta: 'Get Started',
    ctaLink: '/builder',
    hot: false,
  },
  {
    name: 'Basic',
    price: '₹99',
    period: '/mo',
    features: [
      { text: '20 ATS Scans', ok: true },
      { text: 'Unlimited Downloads', ok: true },
      { text: 'Full Dashboard', ok: true },
      { text: 'AI Enhancement', ok: true },
      { text: 'All Templates', ok: true },
      { text: 'Auto Apply', ok: false },
    ],
    cta: 'Get Basic',
    hot: true,
  },
  {
    name: 'Premium',
    price: '₹249',
    period: '/mo',
    features: [
      { text: 'Unlimited ATS Scans', ok: true },
      { text: 'Unlimited Downloads', ok: true },
      { text: 'Full Dashboard', ok: true },
      { text: 'AI Enhancement', ok: true },
      { text: 'All Templates', ok: true },
      { text: 'Auto Apply', ok: true },
    ],
    cta: 'Get Premium',
    hot: false,
  },
];

export default function Pricing() {
  const navigate = useNavigate();

  const handleUpgrade = (planName) => {
    toast.info(`Checkout isn't connected yet — this demo has no payment backend. This is where the ${planName} plan checkout would start.`);
    navigate('/account');
  };

  return (
    <div className="p-6 md:p-8">
      <h1 className="font-body text-2xl md:text-3xl font-bold mb-1.5">Simple Pricing</h1>
      <p className="text-muted-foreground text-sm mb-8">No hidden fees. No USD pricing. Built for India 🇮🇳</p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 max-w-3xl">
        {plans.map((plan, i) => (
          <motion.div
            key={plan.name}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className={`relative bg-card border rounded-2xl p-6 transition-all ${
              plan.hot ? 'border-primary shadow-lg shadow-primary/10' : 'border-border hover:border-border/70'
            }`}
          >
            {plan.hot && (
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground text-[11px] font-semibold px-3.5 py-1 rounded-full whitespace-nowrap">
                Most Popular
              </div>
            )}

            <div className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground mb-2.5">{plan.name}</div>
            <div className="font-body text-4xl font-bold tracking-tight mb-5">
              {plan.price}<sub className="text-base font-normal text-muted-foreground tracking-normal">{plan.period}</sub>
            </div>

            <ul className="space-y-0 mb-6">
              {plan.features.map((f, fi) => (
                <li key={fi} className="flex items-center gap-2 py-2 border-b border-border last:border-0 text-sm text-muted-foreground">
                  {f.ok ? <Check size={14} className="text-aiq-green" /> : <X size={14} className="text-muted-foreground/40" />}
                  <span className={f.ok ? '' : 'opacity-50'}>{f.text}</span>
                </li>
              ))}
            </ul>

            {plan.ctaLink ? (
              <Link
                to={plan.ctaLink}
                className={`w-full flex items-center justify-center py-3 rounded-[10px] text-sm font-semibold transition-all ${
                  plan.hot
                    ? 'bg-primary text-primary-foreground hover:opacity-90'
                    : 'border border-border text-foreground hover:border-primary hover:text-primary'
                }`}
              >
                {plan.cta}
              </Link>
            ) : (
              <button
                onClick={() => handleUpgrade(plan.name)}
                className={`w-full flex items-center justify-center py-3 rounded-[10px] text-sm font-semibold transition-all ${
                  plan.hot
                    ? 'bg-primary text-primary-foreground hover:opacity-90'
                    : 'border border-border text-foreground hover:border-primary hover:text-primary'
                }`}
              >
                {plan.cta}
              </button>
            )}
          </motion.div>
        ))}
      </div>

      <div className="mt-10 text-xs text-muted-foreground max-w-lg">
        <p className="mb-1.5">💡 <strong>AI features</strong> include summary enhancement, skill suggestions, ATS optimization, and Auto Apply generation.</p>
        <p>This is a demo app with no payment processing connected — upgrading doesn't charge anything.</p>
      </div>
    </div>
  );
}
