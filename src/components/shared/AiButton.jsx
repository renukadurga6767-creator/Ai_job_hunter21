import React from 'react';
import { Sparkles, Loader2 } from 'lucide-react';

export default function AiButton({ onClick, loading, children, className = '' }) {
  return (
    <button
      onClick={onClick}
      disabled={loading}
      className={`inline-flex items-center gap-1.5 bg-primary/10 text-primary border border-primary/25 px-3.5 py-[7px] rounded-[10px] text-xs font-semibold hover:bg-primary/20 hover:border-primary transition-all duration-200 disabled:opacity-50 ${className}`}
    >
      {loading ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
      {children}
    </button>
  );
}