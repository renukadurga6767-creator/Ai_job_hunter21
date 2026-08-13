import React from 'react';
import { TEMPLATES } from '@/lib/templates';
import { Check, Shield } from 'lucide-react';
import { motion } from 'framer-motion';

export default function TemplateSelector({ selected, onSelect }) {
  return (
    <div className="px-5 md:px-7 py-6">
      <h2 className="font-body text-xl md:text-2xl font-bold mb-1">Choose a Template</h2>
      <p className="text-muted-foreground text-sm mb-6">All templates use the same structure — only design changes.</p>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
        {TEMPLATES.map((tpl, i) => (
          <motion.button
            key={tpl.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.03 }}
            onClick={() => onSelect(tpl.id)}
            className={`relative bg-card border rounded-xl p-4 text-left transition-all duration-200 hover:border-primary/50 ${
              selected === tpl.id ? 'border-primary shadow-lg shadow-primary/10' : 'border-border'
            }`}
          >
            {selected === tpl.id && (
              <div className="absolute top-2 right-2 w-5 h-5 bg-primary rounded-full flex items-center justify-center">
                <Check size={12} className="text-primary-foreground" />
              </div>
            )}
            <div className="w-full aspect-[3/4] rounded-lg mb-3 overflow-hidden" style={{ background: '#fff' }}>
              <div className="h-1/3 w-full" style={{ background: tpl.layout === 'header-accent' ? tpl.color : tpl.layout === 'centered' ? '#fff' : '#fff' }}>
                {tpl.layout === 'centered' && <div className="h-full flex items-end justify-center pb-1"><div className="w-2/3 h-0.5 bg-gray-800 rounded" /></div>}
              </div>
              <div className="px-2 py-1 space-y-1">
                <div className="h-0.5 w-3/4 bg-gray-200 rounded" />
                <div className="h-0.5 w-1/2 bg-gray-200 rounded" />
                <div className="h-0.5 w-full bg-gray-100 rounded" />
                <div className="h-0.5 w-2/3 bg-gray-100 rounded" />
              </div>
            </div>
            <div className="text-xs font-semibold mb-0.5">{tpl.name}</div>
            <div className="text-[10px] text-muted-foreground">{tpl.role}</div>
            {tpl.ats && (
              <div className="flex items-center gap-1 mt-1.5 text-[10px] text-aiq-green font-medium">
                <Shield size={10} /> ATS Friendly
              </div>
            )}
          </motion.button>
        ))}
      </div>
    </div>
  );
}