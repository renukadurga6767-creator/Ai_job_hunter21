import React, { useState, useEffect } from 'react';
import { Plus, X, Mail, Briefcase, Calendar, MessageSquare } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { motion, AnimatePresence } from 'framer-motion';

const COLUMNS = [
  { id: 'applied', label: '📨 Applied', cls: 'text-aiq-blue bg-aiq-blue/5' },
  { id: 'viewed', label: '👁 Viewed', cls: 'text-aiq-purple bg-aiq-purple/5' },
  { id: 'interview', label: '🎯 Interview', cls: 'text-aiq-green bg-aiq-green/5' },
  { id: 'offer', label: '🏆 Offer', cls: 'text-aiq-gold bg-aiq-gold/5' },
  { id: 'rejected', label: '❌ Rejected', cls: 'text-aiq-red bg-aiq-red/5' },
];

const STORAGE_KEY = 'aiq_apps';

function loadApps() {
  try {
    const d = localStorage.getItem(STORAGE_KEY);
    return d ? JSON.parse(d) : [];
  } catch { return []; }
}

function saveApps(apps) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(apps)); } catch {}
}

export default function AppTracker() {
  const [apps, setApps] = useState(loadApps);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ company: '', role: '', portal: '', date: new Date().toISOString().split('T')[0], status: 'applied', notes: '' });

  useEffect(() => { saveApps(apps); }, [apps]);

  const addApp = () => {
    if (!form.company || !form.role) return;
    setApps(prev => [...prev, { ...form, id: Date.now() }]);
    setForm({ company: '', role: '', portal: '', date: new Date().toISOString().split('T')[0], status: 'applied', notes: '' });
    setOpen(false);
  };

  const deleteApp = (id) => setApps(prev => prev.filter(a => a.id !== id));
  const changeStatus = (id, status) => setApps(prev => prev.map(a => a.id === id ? { ...a, status } : a));

  const counts = { total: apps.length, interview: apps.filter(a => ['interview', 'offer'].includes(a.status)).length, pending: apps.filter(a => ['applied', 'viewed'].includes(a.status)).length, rejected: apps.filter(a => a.status === 'rejected').length };

  return (
    <div className="p-6 md:p-8">
      {/* Header */}
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="font-body text-2xl md:text-3xl font-bold">Application Tracker</h1>
          <p className="text-muted-foreground text-sm">Track every job application in one place</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <button className="inline-flex items-center gap-1.5 bg-primary text-primary-foreground px-4 py-2 rounded-[10px] text-xs font-semibold hover:opacity-90 transition-all">
              <Plus size={14} /> Add Application
            </button>
          </DialogTrigger>
          <DialogContent className="bg-card border-border">
            <DialogHeader>
              <DialogTitle className="font-body">Add Application</DialogTitle>
            </DialogHeader>
            <div className="space-y-3 mt-2">
              <Input placeholder="Company Name" value={form.company} onChange={e => setForm({ ...form, company: e.target.value })} />
              <Input placeholder="Job Role / Title" value={form.role} onChange={e => setForm({ ...form, role: e.target.value })} />
              <Input placeholder="Applied on (Naukri / LinkedIn / etc.)" value={form.portal} onChange={e => setForm({ ...form, portal: e.target.value })} />
              <Input type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} />
              <Select value={form.status} onValueChange={v => setForm({ ...form, status: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {COLUMNS.map(c => <SelectItem key={c.id} value={c.id}>{c.label}</SelectItem>)}
                </SelectContent>
              </Select>
              <Textarea placeholder="Notes (optional)" rows={2} value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} />
              <button onClick={addApp} className="w-full bg-primary text-primary-foreground py-2.5 rounded-[10px] text-sm font-semibold hover:opacity-90 transition-all">
                Save Application
              </button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-7">
        {[
          { label: 'Total Applied', value: counts.total, cls: '' },
          { label: 'Interviews', value: counts.interview, cls: 'border-aiq-green/20 text-aiq-green' },
          { label: 'Pending', value: counts.pending, cls: 'border-aiq-orange/20 text-aiq-orange' },
          { label: 'Rejected', value: counts.rejected, cls: 'border-aiq-red/20 text-aiq-red' },
        ].map((s, i) => (
          <div key={i} className={`bg-card border border-border rounded-2xl px-5 py-4 ${s.cls}`}>
            <span className={`font-body text-3xl font-bold block ${s.cls ? '' : 'text-foreground'}`}>{s.value}</span>
            <span className="text-xs text-muted-foreground block mt-0.5">{s.label}</span>
          </div>
        ))}
      </div>

      {/* Kanban */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3 overflow-x-auto pb-4">
        {COLUMNS.map(col => {
          const items = apps.filter(a => a.status === col.id);
          return (
            <div key={col.id} className="bg-card border border-border rounded-2xl min-h-[300px] overflow-hidden">
              <div className={`px-3.5 py-2.5 text-xs font-semibold border-b border-border ${col.cls}`}>{col.label}</div>
              <div className="p-2.5 space-y-2">
                <AnimatePresence>
                  {items.length === 0 && (
                    <p className="text-center py-5 text-xs text-muted-foreground">No applications</p>
                  )}
                  {items.map(app => (
                    <motion.div
                      key={app.id}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      className="bg-secondary border border-border rounded-[10px] p-3 relative group"
                    >
                      <button onClick={() => deleteApp(app.id)} className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-aiq-red transition-all text-xs">✕</button>
                      <div className="font-semibold text-[13px]">{app.company}</div>
                      <div className="text-[11px] text-muted-foreground mb-2">{app.role}</div>
                      <div className="flex items-center justify-between">
                        <span className="bg-muted px-2 py-0.5 rounded-full text-[10px] text-muted-foreground">{app.portal || 'Direct'}</span>
                        <span className="text-[10px] text-muted-foreground">{app.date}</span>
                      </div>
                      {app.notes && <div className="text-[11px] text-muted-foreground mt-2 leading-snug">{app.notes}</div>}
                      <select
                        value={app.status}
                        onChange={e => changeStatus(app.id, e.target.value)}
                        className="w-full bg-muted border border-border rounded-md text-muted-foreground px-2 py-1 text-[11px] mt-2 cursor-pointer font-body outline-none"
                      >
                        {COLUMNS.map(c => <option key={c.id} value={c.id}>{c.id[0].toUpperCase() + c.id.slice(1)}</option>)}
                      </select>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}