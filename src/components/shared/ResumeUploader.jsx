import React, { useRef, useState } from 'react';
import { Upload, Loader2, FileText, X } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { toast } from 'sonner';

/**
 * ResumeUploader — upload a PDF/DOCX/TXT resume and get back extracted text + structured data.
 * Props:
 *   onTextExtracted(text: string)          — raw resume text
 *   onDataParsed(data: object)             — structured parsed fields (optional)
 *   label                                  — label shown above dropzone
 *   parseStructured                        — if true, also calls AI to parse into structured JSON
 */
export default function ResumeUploader({ onTextExtracted, onDataParsed, label = 'Upload Resume', parseStructured = false }) {
  const inputRef = useRef(null);
  const [loading, setLoading] = useState(false);
  const [fileName, setFileName] = useState('');

  const handleFile = async (file) => {
    if (!file) return;
    const allowed = ['application/pdf', 'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain'];
    if (!allowed.includes(file.type) && !file.name.match(/\.(pdf|doc|docx|txt)$/i)) {
      toast.error('Please upload a PDF, DOCX, or TXT file');
      return;
    }
    setFileName(file.name);
    setLoading(true);
    try {
      // Upload file
      const { file_url } = await base44.integrations.Core.UploadFile({ file });

      if (parseStructured) {
        // Extract structured resume data via AI
        const result = await base44.integrations.Core.ExtractDataFromUploadedFile({
          file_url,
          json_schema: {
            type: "object",
            properties: {
              name: { type: "string" },
              title: { type: "string" },
              email: { type: "string" },
              phone: { type: "string" },
              location: { type: "string" },
              linkedin: { type: "string" },
              summary: { type: "string" },
              skills: { type: "array", items: { type: "string" } },
              experiences: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    title: { type: "string" },
                    company: { type: "string" },
                    from: { type: "string" },
                    to: { type: "string" },
                    desc: { type: "string" },
                  }
                }
              },
              education: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    school: { type: "string" },
                    degree: { type: "string" },
                    field: { type: "string" },
                    year: { type: "string" },
                  }
                }
              },
              raw_text: { type: "string" },
            }
          }
        });

        if (result.status === 'success' && result.output) {
          const parsed = Array.isArray(result.output) ? result.output[0] : result.output;
          if (parsed.raw_text && onTextExtracted) onTextExtracted(parsed.raw_text);
          if (onDataParsed) onDataParsed(parsed);
          toast.success('Resume parsed and auto-filled!');
        } else {
          throw new Error(result.details || 'Extraction failed');
        }
      } else {
        // Just get raw text via LLM
        const text = await base44.integrations.Core.InvokeLLM({
          prompt: `Extract ALL text content from this resume file and return it as plain text, preserving the structure. File URL: ${file_url}`,
          file_urls: [file_url],
        });
        if (onTextExtracted) onTextExtracted(text);
        toast.success('Resume text extracted!');
      }
    } catch (err) {
      toast.error('Failed to parse resume. Try a different file.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const onDrop = (e) => {
    e.preventDefault();
    handleFile(e.dataTransfer.files[0]);
  };

  return (
    <div className="mb-4">
      {label && <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider mb-2">{label}</p>}
      <div
        onClick={() => !loading && inputRef.current?.click()}
        onDrop={onDrop}
        onDragOver={e => e.preventDefault()}
        className="flex items-center gap-3 border border-dashed border-border rounded-xl px-4 py-3.5 cursor-pointer hover:border-primary/60 hover:bg-primary/5 transition-all group"
      >
        <input ref={inputRef} type="file" accept=".pdf,.doc,.docx,.txt" className="hidden" onChange={e => handleFile(e.target.files[0])} />
        {loading ? (
          <Loader2 size={20} className="text-primary animate-spin shrink-0" />
        ) : fileName ? (
          <FileText size={20} className="text-aiq-green shrink-0" />
        ) : (
          <Upload size={20} className="text-muted-foreground group-hover:text-primary transition-colors shrink-0" />
        )}
        <div className="flex-1 min-w-0">
          {loading ? (
            <p className="text-sm text-muted-foreground">Parsing resume with AI...</p>
          ) : fileName ? (
            <p className="text-sm text-aiq-green font-medium truncate">{fileName}</p>
          ) : (
            <p className="text-sm text-muted-foreground">Drop your resume here or <span className="text-primary font-semibold">browse</span></p>
          )}
          <p className="text-[10px] text-muted-foreground mt-0.5">PDF, DOCX, or TXT supported</p>
        </div>
        {fileName && !loading && (
          <button onClick={(e) => { e.stopPropagation(); setFileName(''); }} className="text-muted-foreground hover:text-aiq-red">
            <X size={14} />
          </button>
        )}
      </div>
    </div>
  );
}