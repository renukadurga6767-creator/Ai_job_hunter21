import React from 'react';

export default function FormCard({ icon, title, action, children }) {
  return (
    <div className="bg-card border border-border rounded-2xl p-5 mb-4 transition-colors hover:border-border/70">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2 text-[13px] font-semibold uppercase tracking-wider text-foreground">
          {icon}
          {title}
        </div>
        {action}
      </div>
      {children}
    </div>
  );
}