import React from 'react';
import { TEMPLATES, buildResumeHTML } from '@/lib/templates';
import { Download, Check } from 'lucide-react';

export default function ResumePreview({ data }) {
  const html = buildResumeHTML(data, data.selectedTemplate);
  const hasContent = data.name || data.title;

  const handleDownload = () => {
    if (!data.name) return;
    const fullHTML = `<!DOCTYPE html><html><head><meta charset="UTF-8"><title>${data.name} Resume</title>
      <link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@300;400;500;600;700&display=swap" rel="stylesheet">
      <style>*{box-sizing:border-box;margin:0;padding:0;}body{font-family:'Bricolage Grotesque',sans-serif;background:white;}@page{size:A4;margin:0;}@media print{body{-webkit-print-color-adjust:exact;print-color-adjust:exact;}}</style>
      </head><body>${html}</body></html>`;
    const w = window.open('', '_blank');
    w.document.write(fullHTML);
    w.document.close();
    w.onload = () => w.print();
  };

  return (
    <div className="hidden md:flex flex-col bg-secondary border-l border-border h-full">
      {/* Top bar with template switcher */}
      <div className="flex items-center justify-between px-5 py-3.5 border-b border-border">
        <span className="text-xs font-semibold text-muted-foreground">Live Preview</span>
        <div className="flex gap-1.5">
          {TEMPLATES.slice(0, 6).map(tpl => (
            <button
              key={tpl.id}
              title={tpl.name}
              className={`w-7 h-7 rounded-md text-[10px] font-bold flex items-center justify-center transition-all ${
                data.selectedTemplate === tpl.id
                  ? 'bg-primary/10 border-primary text-primary border'
                  : 'bg-muted border border-border text-muted-foreground hover:border-primary/50'
              }`}
            >
              {tpl.name[0]}
            </button>
          ))}
        </div>
      </div>

      {/* Preview area */}
      <div className="flex-1 overflow-y-auto p-6 flex justify-center">
        {hasContent ? (
          <div
            className="w-full max-w-[540px] bg-white rounded-lg shadow-2xl shadow-black/40 min-h-[700px] overflow-hidden"
            dangerouslySetInnerHTML={{ __html: html }}
          />
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center gap-3 text-muted-foreground">
            <span className="text-5xl">📄</span>
            <p className="text-sm text-center">Fill in your details to see<br />your resume preview here</p>
          </div>
        )}
      </div>

      {/* Download button */}
      <div className="px-5 py-3.5 border-t border-border">
        <button
          onClick={handleDownload}
          disabled={!data.name}
          className="w-full flex items-center justify-center gap-2 bg-aiq-green text-black py-3 rounded-[10px] text-sm font-bold hover:opacity-90 transition-all hover:-translate-y-0.5 disabled:opacity-40"
        >
          <Download size={16} />
          Download PDF
        </button>
      </div>
    </div>
  );
}