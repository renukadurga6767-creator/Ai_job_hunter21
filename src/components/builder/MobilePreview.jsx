import React from 'react';
import { buildResumeHTML } from '@/lib/templates';
import { ArrowLeft, Download } from 'lucide-react';

export default function MobilePreview({ data, onBack }) {
  const html = buildResumeHTML(data, data.selectedTemplate);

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
    <div className="h-full flex flex-col md:hidden overflow-y-auto p-5">
      <div className="flex items-center justify-between mb-4">
        <button onClick={onBack} className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-all">
          <ArrowLeft size={14} /> Back to editing
        </button>
        {data.name && (
          <button onClick={handleDownload} className="flex items-center gap-1 text-sm text-aiq-green font-semibold">
            <Download size={14} /> PDF
          </button>
        )}
      </div>
      {data.name ? (
        <div className="bg-white rounded-lg shadow-2xl shadow-black/40 overflow-hidden"
          dangerouslySetInnerHTML={{ __html: html }}
        />
      ) : (
        <div className="flex-1 flex items-center justify-center text-muted-foreground text-sm">
          Fill in your details first
        </div>
      )}
    </div>
  );
}