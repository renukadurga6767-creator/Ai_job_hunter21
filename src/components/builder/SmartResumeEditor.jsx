import React, { useState, useRef } from 'react';
import { X, Upload, Loader2, FileText, Edit3, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { base44 } from '@/api/base44Client';
import { toast } from 'sonner';
import QuickEditView from './QuickEditView';
import ResumeForm from './ResumeForm';
import ResumePreview from './ResumePreview';

export default function SmartResumeEditor({ store, onClose }) {
  const [stage, setStage] = useState('upload'); // upload | choose | quickedit | smartedit
  const [loading, setLoading] = useState(false);
  const [rawText, setRawText] = useState('');
  const [fileName, setFileName] = useState('');
  const inputRef = React.useRef(null);

  const handleFile = async (file) => {
    if (!file) return;
    const allowed = ['application/pdf', 'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
    if (!allowed.includes(file.type) && !file.name.match(/\.(pdf|doc|docx)$/i)) {
      toast.error('Please upload a PDF or DOCX file');
      return;
    }
    setFileName(file.name);
    setLoading(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });

      // Extract structured data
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
        setRawText(parsed.raw_text || '');
        // Pre-fill store with parsed data
        applyParsedData(parsed);
        setStage('choose');
      } else {
        // fallback to quick edit with raw text extraction
        const text = await base44.integrations.Core.InvokeLLM({
          prompt: `Extract ALL text from this resume file and return as plain text. File: ${file_url}`,
          file_urls: [file_url],
        });
        setRawText(text || '');
        setStage('quickedit');
        toast.info('Could not fully parse structure — Review and edit your resume');
      }
    } catch (err) {
      toast.error('Failed to read file. Try a different format.');
    } finally {
      setLoading(false);
    }
  };

  const applyParsedData = (parsed) => {
    if (parsed.name) store.updateField('name', parsed.name);
    if (parsed.title) store.updateField('title', parsed.title);
    if (parsed.email) store.updateField('email', parsed.email);
    if (parsed.phone) store.updateField('phone', parsed.phone);
    if (parsed.location) store.updateField('location', parsed.location);
    if (parsed.linkedin) store.updateField('linkedin', parsed.linkedin);
    if (parsed.summary) store.updateField('summary', parsed.summary);
    if (parsed.skills?.length) store.addMultipleSkills(parsed.skills);
    if (parsed.experiences?.length || parsed.education?.length) {
      store.setData(prev => ({
        ...prev,
        experiences: parsed.experiences?.length
          ? parsed.experiences.map((e, i) => ({ id: i, title: e.title || '', company: e.company || '', from: e.from || '', to: e.to || '', desc: e.desc || '' }))
          : prev.experiences,
        education: parsed.education?.length
          ? parsed.education.map((e, i) => ({ id: i, school: e.school || '', degree: e.degree || '', field: e.field || '', year: e.year || '' }))
          : prev.education,
      }));
    }
  };

  const onDrop = (e) => {
    e.preventDefault();
    handleFile(e.dataTransfer.files[0]);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-md p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96 }}
        className="relative bg-card border border-border rounded-2xl shadow-2xl w-full max-w-5xl max-h-[90vh] flex flex-col overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-border shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
              <Sparkles size={16} className="text-primary" />
            </div>
            <div>
              <h2 className="text-sm font-bold">Smart Resume Editor</h2>
              <p className="text-[11px] text-muted-foreground">
                {stage === 'upload' && 'Upload your existing resume to edit'}
                {stage === 'choose' && 'Choose how you want to edit'}
                {stage === 'quickedit' && 'Review and edit your resume'}
                {stage === 'smartedit' && 'Edit your resume — live preview updates'}
              </p>
            </div>
          </div>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground transition-colors">
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-hidden flex flex-col">
          <AnimatePresence mode="wait">

            {/* UPLOAD STAGE */}
            {stage === 'upload' && (
              <motion.div key="upload"
                initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                className="flex-1 flex flex-col items-center justify-center p-10"
              >
                <input ref={inputRef} type="file" accept=".pdf,.doc,.docx" className="hidden"
                  onChange={e => handleFile(e.target.files[0])} />
                <div
                  onDrop={onDrop}
                  onDragOver={e => e.preventDefault()}
                  onClick={() => !loading && inputRef.current?.click()}
                  className="w-full max-w-md border-2 border-dashed border-border rounded-2xl p-10 flex flex-col items-center gap-4 cursor-pointer hover:border-primary/60 hover:bg-primary/5 transition-all group"
                >
                  {loading ? (
                    <>
                      <Loader2 size={36} className="text-primary animate-spin" />
                      <p className="text-sm font-medium text-muted-foreground">Analyzing your resume…</p>
                    </>
                  ) : (
                    <>
                      <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                        <Upload size={28} className="text-primary" />
                      </div>
                      <div className="text-center">
                        <p className="text-sm font-semibold mb-1">Drop your resume here</p>
                        <p className="text-xs text-muted-foreground">or <span className="text-primary font-semibold">browse files</span></p>
                        <p className="text-[11px] text-muted-foreground mt-2">PDF or DOCX supported</p>
                      </div>
                    </>
                  )}
                </div>
              </motion.div>
            )}

            {/* CHOOSE MODE STAGE */}
            {stage === 'choose' && (
              <motion.div key="choose"
                initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                className="flex-1 flex flex-col items-center justify-center p-10 gap-6"
              >
                <div className="flex items-center gap-2 bg-aiq-green/10 border border-aiq-green/30 text-aiq-green px-4 py-2 rounded-full text-xs font-semibold">
                  ✓ Resume parsed: {fileName}
                </div>
                <p className="text-sm text-muted-foreground">How would you like to edit it?</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full max-w-lg">
                  {/* Quick Edit */}
                  <button
                    onClick={() => setStage('quickedit')}
                    className="group flex flex-col gap-3 bg-secondary border border-border rounded-2xl p-6 text-left hover:border-primary/50 transition-all"
                  >
                    <div className="w-10 h-10 rounded-xl bg-aiq-blue/10 flex items-center justify-center group-hover:bg-aiq-blue/20 transition-colors">
                      <Edit3 size={20} className="text-aiq-blue" />
                    </div>
                    <div>
                      <p className="text-sm font-bold mb-1">Quick Edit</p>
                      <p className="text-xs text-muted-foreground leading-relaxed">Edit resume text directly. Keeps layout as-is.</p>
                    </div>
                    <span className="text-[10px] text-muted-foreground border border-border rounded-full px-2.5 py-0.5 self-start">Visual Mode</span>
                  </button>

                  {/* Smart Edit */}
                  <button
                    onClick={() => setStage('smartedit')}
                    className="group flex flex-col gap-3 bg-primary/5 border border-primary/30 rounded-2xl p-6 text-left hover:border-primary transition-all"
                  >
                    <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                      <Sparkles size={20} className="text-primary" />
                    </div>
                    <div>
                      <p className="text-sm font-bold mb-1">Smart Edit</p>
                      <p className="text-xs text-muted-foreground leading-relaxed">Full builder + AI optimization + live preview.</p>
                    </div>
                    <span className="text-[10px] text-primary border border-primary/30 bg-primary/10 rounded-full px-2.5 py-0.5 self-start font-semibold">★ Recommended</span>
                  </button>
                </div>
              </motion.div>
            )}

            {/* QUICK EDIT STAGE */}
            {stage === 'quickedit' && (
              <motion.div key="quickedit"
                initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                className="flex-1 overflow-hidden"
              >
                <QuickEditView rawText={rawText} data={store.data} onSwitchToSmart={() => setStage('smartedit')} />
              </motion.div>
            )}

            {/* SMART EDIT STAGE — full builder */}
            {stage === 'smartedit' && (
              <motion.div key="smartedit"
                initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                className="flex-1 overflow-hidden grid grid-cols-1 md:grid-cols-2"
              >
                <div className="overflow-y-auto">
                  <ResumeForm data={store.data} store={store} />
                </div>
                <ResumePreview data={store.data} />
              </motion.div>
            )}

          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}