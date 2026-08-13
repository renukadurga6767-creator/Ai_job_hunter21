import React, { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, Download, FileText, RotateCcw, Loader2, Edit3, Eye } from 'lucide-react';
import { toast } from 'sonner';

// ── PDF.js CDN loader ─────────────────────────────────────────────
const PDFJS_CDN = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174';
let pdfJsPromise = null;
function loadPdfJs() {
  if (window.pdfjsLib) return Promise.resolve(window.pdfjsLib);
  if (pdfJsPromise) return pdfJsPromise;
  pdfJsPromise = new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = `${PDFJS_CDN}/pdf.min.js`;
    s.crossOrigin = 'anonymous';
    s.onload = () => {
      try {
        window.pdfjsLib.GlobalWorkerOptions.workerSrc = `${PDFJS_CDN}/pdf.worker.min.js`;
        resolve(window.pdfjsLib);
      } catch (e) { reject(e); }
    };
    s.onerror = () => reject(new Error('Failed to load PDF.js'));
    document.head.appendChild(s);
  });
  return pdfJsPromise;
}

// ── Mammoth CDN loader ────────────────────────────────────────────
let mammothPromise = null;
function loadMammoth() {
  if (window.mammoth) return Promise.resolve(window.mammoth);
  if (mammothPromise) return mammothPromise;
  mammothPromise = new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = 'https://cdnjs.cloudflare.com/ajax/libs/mammoth/1.6.0/mammoth.browser.min.js';
    s.crossOrigin = 'anonymous';
    s.onload = () => resolve(window.mammoth);
    s.onerror = () => reject(new Error('Failed to load Mammoth'));
    document.head.appendChild(s);
  });
  return mammothPromise;
}

// ── Upload Screen ─────────────────────────────────────────────────
function UploadScreen({ onFile, loading }) {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);

  const handleFile = (file) => {
    if (!file) return;
    if (!/\.(pdf|doc|docx)$/i.test(file.name)) {
      toast.error('Please upload a PDF or DOCX file');
      return;
    }
    onFile(file);
  };

  return (
    <div
      className="flex-1 flex items-center justify-center p-8"
      style={{ background: 'radial-gradient(ellipse 70% 50% at 50% 0%, rgba(124,108,248,0.1) 0%, transparent 70%)' }}
    >
      <input
        ref={inputRef}
        type="file"
        accept=".pdf,.doc,.docx"
        className="hidden"
        onChange={(e) => {
          handleFile(e.target.files?.[0]);
          e.target.value = '';
        }}
      />

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-[480px]">
        <div className="bg-card border border-border rounded-2xl p-9 text-center">
          <div
            className="w-14 h-14 mx-auto mb-5 rounded-2xl flex items-center justify-center"
            style={{ background: 'linear-gradient(135deg,hsl(248,90%,70%),#a78bfa)', boxShadow: '0 0 28px rgba(124,108,248,0.3)' }}
          >
            <FileText size={26} color="#fff" />
          </div>
          <h2 className="font-heading text-2xl font-bold mb-2 tracking-tight">Resume Editor</h2>
          <p className="text-muted-foreground text-sm leading-relaxed mb-7">
            Upload your PDF or DOCX — it renders exactly as-is. Click any text to edit, then download your updated resume.
          </p>

          <div
            onDrop={(e) => { e.preventDefault(); setDragging(false); if (!loading) handleFile(e.dataTransfer.files?.[0]); }}
            onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onClick={() => !loading && inputRef.current?.click()}
            className={`border-2 border-dashed rounded-xl p-8 cursor-pointer transition-all flex flex-col items-center gap-3 ${
              dragging ? 'border-primary bg-primary/10' : 'border-border hover:border-primary/60 hover:bg-primary/5'
            }`}
          >
            {loading ? (
              <>
                <Loader2 size={36} className="text-primary animate-spin" />
                <p className="text-sm font-medium">Loading your resume…</p>
                <p className="text-xs text-muted-foreground">This may take a few seconds</p>
              </>
            ) : (
              <>
                <div className="w-12 h-12 rounded-xl bg-secondary border border-border flex items-center justify-center">
                  <Upload size={20} className="text-muted-foreground" />
                </div>
                <p className="text-sm font-semibold">Drop your resume here</p>
                <p className="text-xs text-muted-foreground">or <span className="text-primary font-semibold">click to browse</span></p>
                <div className="flex gap-2 mt-1">
                  {['PDF', 'DOCX', 'DOC'].map((f) => (
                    <span key={f} className="text-[11px] font-mono bg-background border border-border px-2.5 py-1 rounded-md text-muted-foreground">{f}</span>
                  ))}
                </div>
              </>
            )}
          </div>

          <div className="mt-5 bg-background border border-border rounded-xl p-4 text-left">
            <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-3">How it works</p>
            {['Upload your PDF or DOCX resume', 'Resume renders exactly as-is', 'Switch to Edit mode — click any text', 'Download the updated PDF'].map((step, i) => (
              <div key={i} className="flex items-center gap-3 mb-2 last:mb-0">
                <span className="text-[11px] font-mono text-primary font-semibold w-4 shrink-0">{i + 1}</span>
                <span className="text-xs text-muted-foreground">{step}</span>
              </div>
            ))}
          </div>
        </div>
      </motion.div>
    </div>
  );
}

// ── PDF Page View ─────────────────────────────────────────────────
function PDFPageView({ page, editMode, onTextEdit, pageIndex }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const c = canvasRef.current;
    if (!c || !page?.offscreen) return;
    c.width = page.width;
    c.height = page.height;
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.drawImage(page.offscreen, 0, 0);
  }, [page]);

  if (!page) return null;

  return (
    <div style={{ position: 'relative', width: page.width, background: '#fff', boxShadow: '0 4px 24px rgba(0,0,0,0.5)', flexShrink: 0 }}>
      <canvas ref={canvasRef} style={{ display: 'block' }} />
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, overflow: 'hidden', pointerEvents: editMode ? 'auto' : 'none' }}>
        {page.textItems.map((item, idx) => (
          <span
            key={idx}
            contentEditable={editMode}
            suppressContentEditableWarning
            onInput={(e) => {
              if (editMode && onTextEdit) {
                onTextEdit(pageIndex, idx, e.currentTarget.textContent);
              }
            }}
            style={{
              position: 'absolute',
              left: item.x,
              top: item.y,
              fontSize: item.fontSize + 'px',
              fontFamily: item.fontFamily,
              fontWeight: item.fontWeight || 'normal',
              whiteSpace: 'pre',
              lineHeight: 1,
              color: editMode ? 'rgba(0,0,0,0.92)' : 'transparent',
              background: 'transparent',
              border: 'none',
              outline: 'none',
              cursor: editMode ? 'text' : 'default',
              padding: 0,
              margin: 0,
              userSelect: editMode ? 'text' : 'none',
              transform: item.scaleX && item.scaleX !== 1 ? `scaleX(${item.scaleX})` : undefined,
              transformOrigin: '0 0',
            }}
            onFocus={(e) => {
              if (editMode) {
                e.currentTarget.style.background = 'rgba(124,108,248,0.15)';
                e.currentTarget.style.outline = '1.5px solid hsl(248,90%,70%)';
                e.currentTarget.style.borderRadius = '2px';
              }
            }}
            onBlur={(e) => {
              e.currentTarget.style.background = 'transparent';
              e.currentTarget.style.outline = 'none';
            }}
          >
            {item.str}
          </span>
        ))}
      </div>
    </div>
  );
}

// ── PDF Viewer ────────────────────────────────────────────────────
function PDFViewer({ pages, editMode, onTextEdit }) {
  return (
    <div className="flex-1 overflow-y-auto flex flex-col items-center py-6 gap-5 px-4" style={{ background: '#3a3d42' }}>
      {pages.map((pg, i) => (
        <PDFPageView key={i} page={pg} editMode={editMode} onTextEdit={onTextEdit} pageIndex={i} />
      ))}
    </div>
  );
}

// ── DOCX Viewer ───────────────────────────────────────────────────
function DocxViewer({ htmlRef, html, editMode }) {
  const [width, setWidth] = useState(() => Math.min(794, window.innerWidth - 32));

  useEffect(() => {
    const onResize = () => setWidth(Math.min(794, window.innerWidth - 32));
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Set innerHTML once when html is ready; preserve edits afterward
  useEffect(() => {
    if (htmlRef.current && htmlRef.current.innerHTML !== html) {
      htmlRef.current.innerHTML = html;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [html]);

  return (
    <div className="flex-1 overflow-y-auto flex flex-col items-center py-6 px-4" style={{ background: '#3a3d42' }}>
      <style>{`
        .docx-editor { outline: none; }
        .docx-editor:focus { outline: none; }
        .docx-editor[contenteditable="true"]:hover { cursor: text; }
        .docx-editor h1 { font-size: 22px; font-weight: 700; margin-bottom: 8px; }
        .docx-editor h2 { font-size: 17px; font-weight: 600; margin: 14px 0 5px; }
        .docx-editor h3 { font-size: 14px; font-weight: 600; margin: 10px 0 4px; }
        .docx-editor p  { margin-bottom: 4px; }
        .docx-editor ul, .docx-editor ol { padding-left: 22px; margin-bottom: 8px; }
        .docx-editor table { width: 100%; border-collapse: collapse; margin-bottom: 10px; }
        .docx-editor td, .docx-editor th { border: 1px solid #ccc; padding: 5px 9px; }
      `}</style>
      <div
        ref={htmlRef}
        contentEditable={editMode}
        suppressContentEditableWarning
        className="docx-editor"
        style={{
          background: '#fff',
          boxShadow: '0 4px 24px rgba(0,0,0,0.5)',
          width,
          minHeight: 1000,
          padding: '60px 72px',
          color: '#111',
          fontFamily: 'Calibri, Arial, sans-serif',
          fontSize: '13px',
          lineHeight: 1.75,
          outline: 'none',
        }}
      />
    </div>
  );
}

// ── Main Page ─────────────────────────────────────────────────────
export default function ResumeEditor() {
  const [stage, setStage] = useState('upload');
  const [loading, setLoading] = useState(false);
  const [fileName, setFileName] = useState('');
  const [fileType, setFileType] = useState('');
  const [pdfPages, setPdfPages] = useState([]);
  const [docxHtml, setDocxHtml] = useState('');
  const [editMode, setEditMode] = useState(false);

  const docxRef = useRef(null);
  const loadIdRef = useRef(0);

  // Cleanup offscreen canvases on unmount or reset
  useEffect(() => {
    return () => {
      pdfPages.forEach((p) => {
        if (p.offscreen) { p.offscreen.width = 0; p.offscreen.height = 0; }
      });
    };
  }, [pdfPages]);

  const handleTextEdit = useCallback((pageIdx, itemIdx, newText) => {
    setPdfPages((prev) => {
      const next = [...prev];
      const page = { ...next[pageIdx] };
      const items = [...page.textItems];
      items[itemIdx] = { ...items[itemIdx], str: newText };
      page.textItems = items;
      next[pageIdx] = page;
      return next;
    });
  }, []);

  const handleFile = async (file) => {
    if (!file) return;
    const myLoadId = ++loadIdRef.current;
    setFileName(file.name);
    setLoading(true);

    try {
      const isPdf = /\.pdf$/i.test(file.name);
      const isDocx = /\.(doc|docx)$/i.test(file.name);

      if (isPdf) {
        const pdfjs = await loadPdfJs();
        const arrayBuffer = await file.arrayBuffer();
        if (myLoadId !== loadIdRef.current) return;

        const pdf = await pdfjs.getDocument({ data: new Uint8Array(arrayBuffer) }).promise;
        if (myLoadId !== loadIdRef.current) return;

        const firstPage = await pdf.getPage(1);
        const baseViewport = firstPage.getViewport({ scale: 1 });
        const targetWidth = Math.min(794, window.innerWidth - 64);
        const scale = Math.min(2, Math.max(1, targetWidth / baseViewport.width));

        const pages = [];
        for (let i = 1; i <= pdf.numPages; i++) {
          const page = await pdf.getPage(i);
          if (myLoadId !== loadIdRef.current) return;

          const viewport = page.getViewport({ scale });
          const offscreen = document.createElement('canvas');
          offscreen.width = Math.ceil(viewport.width);
          offscreen.height = Math.ceil(viewport.height);
          await page.render({ canvasContext: offscreen.getContext('2d'), viewport }).promise;
          if (myLoadId !== loadIdRef.current) return;

          const textContent = await page.getTextContent();
          const textItems = [];

          for (const item of textContent.items) {
            if (!item.str || !item.str.trim()) continue;

            // Combine item transform with viewport transform to get canvas-space coords
            const tx = pdfjs.Util.transform(viewport.transform, item.transform);
            // Effective font height and width from transform matrix
            const fontHeight = Math.hypot(tx[1], tx[3]);
            const fontWidth  = Math.hypot(tx[0], tx[2]);
            const scaleX = fontHeight > 0 ? fontWidth / fontHeight : 1;
            // tx[4], tx[5] = baseline position; subtract fontHeight to get top of text
            const x = tx[4];
            const y = tx[5] - fontHeight;

            textItems.push({
              str: item.str,
              x: Math.max(0, x),
              y: Math.max(0, y),
              fontSize: Math.max(6, fontHeight),
              fontFamily: 'Arial, sans-serif',
              fontWeight: /bold/i.test(item.fontName || '') ? 'bold' : 'normal',
              scaleX: isFinite(scaleX) && scaleX > 0.3 && scaleX < 3 ? scaleX : 1,
            });
          }

          pages.push({ offscreen, width: Math.ceil(viewport.width), height: Math.ceil(viewport.height), textItems });
        }

        if (myLoadId !== loadIdRef.current) return;
        setPdfPages(pages);
        setFileType('pdf');
        setStage('viewing');
        setEditMode(false);
        toast.success('PDF loaded! Switch to Edit mode to make changes.');

      } else if (isDocx) {
        const mammoth = await loadMammoth();
        const arrayBuffer = await file.arrayBuffer();
        if (myLoadId !== loadIdRef.current) return;

        const result = await mammoth.convertToHtml({ arrayBuffer });
        if (myLoadId !== loadIdRef.current) return;

        setDocxHtml(result.value);
        setFileType('docx');
        setStage('viewing');
        setEditMode(false);
        toast.success('Document loaded! Switch to Edit mode to make changes.');
      }
    } catch (err) {
      console.error(err);
      toast.error('Failed to load file. Try a different file.');
    } finally {
      if (myLoadId === loadIdRef.current) setLoading(false);
    }
  };

  const handleDownload = () => {
    let body = '';

    if (fileType === 'docx') {
      const content = docxRef.current ? docxRef.current.innerHTML : docxHtml;
      body = `<div style="padding:60px 72px;font-family:Calibri,Arial,sans-serif;font-size:13px;line-height:1.75;color:#111;max-width:794px;margin:0 auto;">${content}</div>`;
    } else if (fileType === 'pdf') {
      body = pdfPages.map((pg) => {
        const imgSrc = pg.offscreen.toDataURL('image/jpeg', 0.95);
        return `<div style="position:relative;width:${pg.width}px;height:${pg.height}px;page-break-after:always;overflow:hidden;">
          <img src="${imgSrc}" style="position:absolute;top:0;left:0;width:100%;height:100%;" />
        </div>`;
      }).join('');
    }

    const fullHTML = `<!DOCTYPE html><html><head><meta charset="UTF-8">
      <style>*{box-sizing:border-box;margin:0;padding:0;}body{background:white;}@page{size:A4;margin:0;}@media print{body{-webkit-print-color-adjust:exact;print-color-adjust:exact;}}</style>
      </head><body>${body}</body></html>`;

    const w = window.open('', '_blank');
    if (!w) { toast.error('Please allow popups to download'); return; }
    w.document.write(fullHTML);
    w.document.close();
    setTimeout(() => w.print(), 600);
  };

  const reset = () => {
    loadIdRef.current++;
    setStage('upload');
    setFileName('');
    setPdfPages([]);
    setDocxHtml('');
    setEditMode(false);
    setFileType('');
  };

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <AnimatePresence mode="wait">
        {stage === 'upload' ? (
          <motion.div key="upload" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex-1 flex flex-col overflow-hidden">
            <UploadScreen onFile={handleFile} loading={loading} />
          </motion.div>
        ) : (
          <motion.div key="viewing" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex-1 flex flex-col overflow-hidden">
            {/* Toolbar */}
            <div className="flex items-center justify-between px-4 py-2.5 border-b border-border bg-card shrink-0 flex-wrap gap-2">
              <div className="flex items-center gap-3 min-w-0">
                <div className="flex items-center gap-2 bg-aiq-green/10 border border-aiq-green/30 text-aiq-green px-3 py-1.5 rounded-lg text-xs font-semibold max-w-[220px]">
                  <FileText size={12} className="shrink-0" />
                  <span className="truncate">{fileName}</span>
                </div>
                <span className="text-xs text-muted-foreground hidden md:block">
                  {editMode ? '✏️ Click any text in the document to edit it' : '👁 View mode — toggle Edit to make changes'}
                </span>
              </div>

              <div className="flex items-center gap-2">
                {/* View / Edit toggle */}
                <div className="flex bg-background border border-border rounded-lg p-0.5 gap-0.5">
                  <button
                    onClick={() => setEditMode(false)}
                    className={`flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-md transition-all ${!editMode ? 'bg-secondary text-foreground' : 'text-muted-foreground hover:text-foreground'}`}
                  >
                    <Eye size={12} /> View
                  </button>
                  <button
                    onClick={() => setEditMode(true)}
                    className={`flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-md transition-all ${editMode ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'}`}
                  >
                    <Edit3 size={12} /> Edit
                  </button>
                </div>

                <button
                  onClick={reset}
                  className="flex items-center gap-1.5 text-xs text-muted-foreground border border-border px-3 py-2 rounded-lg hover:text-foreground transition-all"
                >
                  <RotateCcw size={12} /> New
                </button>

                <button
                  onClick={handleDownload}
                  className="flex items-center gap-1.5 text-xs font-bold px-4 py-2 rounded-lg text-white transition-all hover:opacity-85"
                  style={{ background: 'hsl(248,90%,70%)', boxShadow: '0 0 14px rgba(124,108,248,0.35)' }}
                >
                  <Download size={13} /> Download PDF
                </button>
              </div>
            </div>

            {/* Document viewer */}
            {fileType === 'pdf' && (
              <PDFViewer pages={pdfPages} editMode={editMode} onTextEdit={handleTextEdit} />
            )}
            {fileType === 'docx' && (
              <DocxViewer htmlRef={docxRef} html={docxHtml} editMode={editMode} />
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}