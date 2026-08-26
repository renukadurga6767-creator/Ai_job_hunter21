import React, { useState } from 'react';
import { Download, Sparkles, Edit3 } from 'lucide-react';
import { buildResumeHTML } from '@/lib/templates';
import { printResumeHTML } from '@/lib/printResume';

export default function QuickEditView({ rawText, data, onSwitchToSmart }) {
  const [editableText, setEditableText] = useState(rawText || '');

  // Build a "quick" preview using current builder data (may be partially filled)
  const html = buildResumeHTML(data, data.selectedTemplate || 'modern');
  const hasBuilderData = data.name || data.title;

  const handleDownload = () => {
    const body = hasBuilderData ? html : `<div style="font-family:system-ui,sans-serif;white-space:pre-wrap;padding:40px;font-size:11px;color:#111">${editableText}</div>`;
    printResumeHTML(body, 'Resume');
  };

  return (
    <div className="flex flex-col h-full">
      {/* Toolbar */}
      <div className="flex items-center justify-between px-5 py-3 border-b border-border bg-secondary/50 shrink-0 gap-3 flex-wrap">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Edit3 size={13} />
          <span>Edit the text below — your layout will be preserved</span>
        </div>
        <div className="flex gap-2">
          <button
            onClick={onSwitchToSmart}
            className="flex items-center gap-1.5 text-xs font-semibold text-primary border border-primary/30 bg-primary/10 px-3 py-1.5 rounded-lg hover:bg-primary/20 transition-all"
          >
            <Sparkles size={12} /> Switch to Smart Edit
          </button>
          <button
            onClick={handleDownload}
            className="flex items-center gap-1.5 text-xs font-bold text-black bg-aiq-green px-3 py-1.5 rounded-lg hover:opacity-90 transition-all"
          >
            <Download size={12} /> Download PDF
          </button>
        </div>
      </div>

      {/* Split: editable text | preview */}
      <div className="flex-1 overflow-hidden grid grid-cols-1 md:grid-cols-2">
        {/* Editable text side */}
        <div className="flex flex-col border-r border-border overflow-hidden">
          <div className="px-4 py-2 text-[10px] font-semibold text-muted-foreground uppercase tracking-wider border-b border-border bg-secondary/30">
            Resume Text
          </div>
          <textarea
            className="flex-1 resize-none bg-background text-sm text-foreground/90 p-5 outline-none font-mono leading-relaxed"
            value={editableText}
            onChange={e => setEditableText(e.target.value)}
            placeholder="Your resume text will appear here…"
            spellCheck={false}
          />
        </div>

        {/* Preview side */}
        <div className="flex flex-col overflow-hidden">
          <div className="px-4 py-2 text-[10px] font-semibold text-muted-foreground uppercase tracking-wider border-b border-border bg-secondary/30">
            Preview
          </div>
          <div className="flex-1 overflow-y-auto p-4 bg-secondary/20 flex justify-center">
            {hasBuilderData ? (
              <div
                className="w-full max-w-[520px] bg-white rounded-lg shadow-xl min-h-[600px] overflow-hidden"
                dangerouslySetInnerHTML={{ __html: html }}
              />
            ) : (
              <div className="w-full max-w-[520px] bg-white rounded-lg shadow-xl min-h-[600px] overflow-hidden p-8">
                <pre className="whitespace-pre-wrap text-[11px] text-gray-700 leading-relaxed font-sans">
                  {editableText || 'Your resume preview will appear here…'}
                </pre>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}