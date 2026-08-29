import React, { useState } from 'react';
import { useResumeStore } from '@/lib/resumeStore';
import TemplateSelector from '@/components/builder/TemplateSelector';
import ResumeForm from '@/components/builder/ResumeForm';
import ResumePreview from '@/components/builder/ResumePreview';
import OptimizeSection from '@/components/builder/OptimizeSection';
import MobilePreview from '@/components/builder/MobilePreview';
import { ArrowLeft, ArrowRight, ChevronRight, Sparkles } from 'lucide-react';
import SmartResumeEditor from '@/components/builder/SmartResumeEditor';
import { AnimatePresence } from 'framer-motion';

export default function ResumeBuilder() {
  const store = useResumeStore();
  const { data } = store;
  const [step, setStep] = useState(1); // 1=template, 2=form, 3=preview(mobile)
  const [showEditor, setShowEditor] = useState(false);

  const steps = [
    { num: 1, label: 'Template' },
    { num: 2, label: 'Details' },
    { num: 3, label: 'Preview' },
  ];

  if (store.loading) {
    return (
      <div className="flex-1 flex items-center justify-center h-full">
        <div className="w-8 h-8 border-4 border-border border-t-primary rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      {/* Smart Resume Editor modal */}
      <AnimatePresence>
        {showEditor && (
          <SmartResumeEditor store={store} onClose={() => setShowEditor(false)} />
        )}
      </AnimatePresence>

      {/* Step indicator */}
      <div className="flex items-center justify-between px-5 md:px-7 pt-5 pb-2">
        <div className="flex items-center gap-2">
        {steps.map((s, i) => (
          <React.Fragment key={s.num}>
            <button
              onClick={() => setStep(s.num)}
              className={`flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full transition-all ${
                step === s.num
                  ? 'bg-primary text-primary-foreground'
                  : step > s.num
                  ? 'bg-aiq-green/10 text-aiq-green'
                  : 'text-muted-foreground'
              }`}
            >
              <span className="w-5 h-5 rounded-full bg-current/10 flex items-center justify-center text-[10px]">{s.num}</span>
              {s.label}
            </button>
            {i < steps.length - 1 && <ChevronRight size={14} className="text-muted-foreground" />}
          </React.Fragment>
        ))}
        </div>
        <button
          onClick={() => setShowEditor(true)}
          className="flex items-center gap-1.5 text-xs font-semibold bg-primary/10 text-primary border border-primary/25 px-3.5 py-2 rounded-[8px] hover:bg-primary/20 transition-all"
        >
          <Sparkles size={13} /> Smart Resume Editor
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-hidden">
        {step === 1 && (
          <div className="h-full overflow-y-auto">
            <TemplateSelector
              selected={data.selectedTemplate}
              onSelect={(id) => { store.updateField('selectedTemplate', id); }}
            />
            <div className="px-5 md:px-7 pb-8">
              <button
                onClick={() => setStep(2)}
                className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-6 py-3 rounded-[10px] text-sm font-semibold hover:opacity-90 transition-all"
              >
                Continue to Details <ArrowRight size={16} />
              </button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="grid grid-cols-1 md:grid-cols-2 h-full overflow-hidden">
            <div className="overflow-y-auto">
              <ResumeForm data={data} store={store} />
              <div className="px-5 md:px-7 pb-8">
                <OptimizeSection data={data} store={store} />
                <div className="flex gap-3 mt-4">
                  <button onClick={() => setStep(1)} className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-all">
                    <ArrowLeft size={14} /> Templates
                  </button>
                  <button onClick={() => setStep(3)} className="md:hidden flex items-center gap-1 text-sm text-primary font-medium">
                    Preview <ArrowRight size={14} />
                  </button>
                </div>
              </div>
            </div>
            <ResumePreview data={data} />
          </div>
        )}

        {step === 3 && (
          <MobilePreview data={data} onBack={() => setStep(2)} />
        )}
      </div>
    </div>
  );
}