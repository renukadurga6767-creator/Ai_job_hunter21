import { toast } from 'sonner';

const PRINT_STYLES = `*{box-sizing:border-box;margin:0;padding:0;}body{font-family:'Bricolage Grotesque',sans-serif;background:white;}@page{size:A4;margin:0;}@media print{body{-webkit-print-color-adjust:exact;print-color-adjust:exact;}}`;

/**
 * printResumeHTML — opens a print-ready window for the given resume body HTML.
 * Returns false (and shows a toast) if the browser blocked the popup, instead
 * of throwing on a null window reference.
 */
export function printResumeHTML(bodyHTML, title = 'Resume') {
  const fullHTML = `<!DOCTYPE html><html><head><meta charset="UTF-8"><title>${title}</title>
    <link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@300;400;500;600;700&display=swap" rel="stylesheet">
    <style>${PRINT_STYLES}</style>
    </head><body>${bodyHTML}</body></html>`;

  const w = window.open('', '_blank');
  if (!w) {
    toast.error('Please allow popups for this site to download your resume.');
    return false;
  }
  w.document.write(fullHTML);
  w.document.close();
  w.onload = () => w.print();
  return true;
}
