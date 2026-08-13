export const TEMPLATES = [
  { id: 'modern', name: 'Modern', role: 'Software Engineer', color: '#7c6cf8', ats: true, layout: 'header-accent' },
  { id: 'classic', name: 'Classic', role: 'Business Analyst', color: '#111111', ats: true, layout: 'centered' },
  { id: 'minimal', name: 'Minimal', role: 'Product Manager', color: '#0a0a0a', ats: true, layout: 'split-header' },
  { id: 'elegant', name: 'Elegant', role: 'Marketing Manager', color: '#1a3a5c', ats: true, layout: 'header-accent' },
  { id: 'bold', name: 'Bold', role: 'Sales Executive', color: '#e63946', ats: true, layout: 'header-accent' },
  { id: 'corporate', name: 'Corporate', role: 'Finance Professional', color: '#2d3748', ats: true, layout: 'centered' },
  { id: 'creative', name: 'Creative', role: 'UX Designer', color: '#6c63ff', ats: false, layout: 'split-header' },
  { id: 'executive', name: 'Executive', role: 'Senior Manager', color: '#1a1a2e', ats: true, layout: 'header-accent' },
  { id: 'fresher', name: 'Fresher', role: 'Fresh Graduate', color: '#3ecf8e', ats: true, layout: 'centered' },
  { id: 'tech', name: 'Tech Pro', role: 'Full Stack Developer', color: '#7c6cf8', ats: true, layout: 'split-header' },
  { id: 'startup', name: 'Startup', role: 'Startup Founder', color: '#ff7b4f', ats: true, layout: 'header-accent' },
  { id: 'academic', name: 'Academic', role: 'Research Scholar', color: '#2b2d42', ats: true, layout: 'centered' },
  { id: 'data', name: 'Data Science', role: 'Data Analyst', color: '#5ca4ff', ats: true, layout: 'header-accent' },
  { id: 'consulting', name: 'Consulting', role: 'Management Consultant', color: '#333333', ats: true, layout: 'centered' },
  { id: 'healthcare', name: 'Healthcare', role: 'Medical Professional', color: '#00897b', ats: true, layout: 'header-accent' },
  { id: 'teaching', name: 'Teaching', role: 'Educator / Teacher', color: '#5c6bc0', ats: true, layout: 'centered' },
  { id: 'intern', name: 'Internship', role: 'Internship Seeker', color: '#f5c842', ats: true, layout: 'split-header' },
  { id: 'government', name: 'Government', role: 'Govt. Job Aspirant', color: '#1b5e20', ats: true, layout: 'centered' },
];

export function buildResumeHTML(data, templateId) {
  const tpl = TEMPLATES.find(t => t.id === templateId) || TEMPLATES[0];
  const { name, title, email, phone, location, linkedin, summary, experiences = [], education = [], skills = [] } = data;

  const expHTML = experiences.map(e => `
    <div style="margin-bottom:10px">
      <div style="font-weight:600;font-size:10px;color:${tpl.color === '#111111' || tpl.color === '#333333' ? '#111' : tpl.color}">${e.title || 'Job Title'}</div>
      <div style="display:flex;justify-content:space-between;font-size:9px;color:#666;margin-top:1px"><span>${e.company || 'Company'}</span><span>${e.from}${e.to ? ' – ' + e.to : ''}</span></div>
      <div style="font-size:9px;color:#444;margin-top:4px;line-height:1.5">${e.desc || ''}</div>
    </div>`).join('');

  const eduHTML = education.map(e => `
    <div style="margin-bottom:8px">
      <div style="font-weight:600;font-size:10px">${e.degree || 'Degree'}${e.field ? ' — ' + e.field : ''}</div>
      <div style="display:flex;justify-content:space-between;font-size:9px;color:#666"><span>${e.school || 'School'}</span><span>${e.year || ''}</span></div>
    </div>`).join('');

  const sectionTitle = (text) => {
    if (tpl.layout === 'header-accent') {
      return `<div style="font-size:9px;font-weight:700;text-transform:uppercase;letter-spacing:1px;color:${tpl.color};border-bottom:1px solid ${tpl.color}22;padding-bottom:4px;margin:14px 0 10px">${text}</div>`;
    }
    if (tpl.layout === 'centered') {
      return `<div style="font-size:9px;font-weight:700;text-transform:uppercase;letter-spacing:1px;color:#333;border-bottom:1.5px solid #333;padding-bottom:3px;margin:14px 0 8px">${text}</div>`;
    }
    return `<div style="font-size:8px;font-weight:700;text-transform:uppercase;letter-spacing:2px;color:#bbb;margin:14px 0 7px">${text}</div>`;
  };

  const contact = [email, phone, location, linkedin].filter(Boolean);

  let headerHTML = '';
  if (tpl.layout === 'header-accent') {
    headerHTML = `
      <div style="background:linear-gradient(135deg, ${tpl.color}, ${tpl.color}cc);color:white;padding:24px 28px 20px">
        <div style="font-size:20px;font-weight:700;letter-spacing:-0.5px">${name || 'Your Name'}</div>
        <div style="font-size:11px;opacity:0.7;margin-top:2px">${title || 'Job Title'}</div>
        <div style="display:flex;gap:14px;margin-top:8px;font-size:9px;opacity:0.75;flex-wrap:wrap">${contact.map(c => `<span>${c}</span>`).join('')}</div>
      </div>`;
  } else if (tpl.layout === 'centered') {
    headerHTML = `
      <div style="padding:24px 28px 0;text-align:center">
        <div style="font-size:22px;font-weight:700;color:#111;letter-spacing:-0.5px">${name || 'Your Name'}</div>
        <div style="font-size:11px;color:#666;margin-top:2px">${title || 'Job Title'}</div>
        <div style="font-size:9px;color:#888;margin:5px 0 10px">${contact.join(' | ')}</div>
        <div style="border-top:2px solid #111;margin:8px 0"></div>
      </div>`;
  } else {
    headerHTML = `
      <div style="display:grid;grid-template-columns:1fr auto;gap:12px;margin-bottom:16px;padding-bottom:16px;border-bottom:1px solid #e8e8e8;padding:28px 32px 16px">
        <div>
          <div style="font-size:20px;font-weight:700;color:#0a0a0a;letter-spacing:-1px">${name || 'Your Name'}</div>
          <div style="font-size:10px;color:#888;margin-top:2px">${title || ''}</div>
        </div>
        <div style="font-size:9px;color:#999;text-align:right;line-height:1.9">${contact.map(c => `<div>${c}</div>`).join('')}</div>
      </div>`;
  }

  const skillsHTML = tpl.layout === 'header-accent'
    ? `<div style="display:flex;flex-wrap:wrap;gap:5px">${skills.map(s => `<span style="background:${tpl.color}15;color:${tpl.color};padding:2px 9px;border-radius:100px;font-size:8px;font-weight:600">${s}</span>`).join('')}</div>`
    : tpl.layout === 'centered'
    ? `<div style="font-size:9px;color:#444">${skills.join(' • ')}</div>`
    : `<div style="display:flex;flex-wrap:wrap;gap:5px">${skills.map(s => `<span style="border:1px solid #ddd;color:#555;padding:2px 8px;border-radius:4px;font-size:8px">${s}</span>`).join('')}</div>`;

  const bodyPad = tpl.layout === 'split-header' ? 'padding:0 32px 28px' : 'padding:18px 28px';

  return `<div style="font-family:'Bricolage Grotesque',system-ui,sans-serif;font-size:10px;color:#111">
    ${headerHTML}
    <div style="${bodyPad}">
      ${summary ? `${sectionTitle('Summary')}<div style="font-size:9px;color:#444;line-height:1.6">${summary}</div>` : ''}
      ${experiences.length ? `${sectionTitle('Experience')}${expHTML}` : ''}
      ${education.length ? `${sectionTitle('Education')}${eduHTML}` : ''}
      ${skills.length ? `${sectionTitle('Skills')}${skillsHTML}` : ''}
    </div>
  </div>`;
}