import React, { useState } from 'react';
import { Plus, Pencil, Search, Loader2 } from 'lucide-react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { motion } from 'framer-motion';
import { useAppTrackerStore } from '@/lib/appTrackerStore';

const COLUMNS = [
  { id: 'applied', label: '📨 Applied', cls: 'text-aiq-blue bg-aiq-blue/5' },
  { id: 'viewed', label: '👁 Viewed', cls: 'text-aiq-purple bg-aiq-purple/5' },
  { id: 'interview', label: '🎯 Interview', cls: 'text-aiq-green bg-aiq-green/5' },
  { id: 'offer', label: '🏆 Offer', cls: 'text-aiq-gold bg-aiq-gold/5' },
  { id: 'rejected', label: '❌ Rejected', cls: 'text-aiq-red bg-aiq-red/5' },
];

const EMPTY_FORM = { company: '', role: '', portal: '', date: new Date().toISOString().split('T')[0], status: 'applied', notes: '' };

export default function AppTracker() {
  const store = useAppTrackerStore();
  const { apps } = store;
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [search, setSearch] = useState('');
  const [saving, setSaving] = useState(false);

  if (store.loading) {
    return (
      <div className="p-6 md:p-8 flex items-center justify-center h-full">
        <div className="w-8 h-8 border-4 border-border border-t-primary rounded-full animate-spin"></div>
      </div>
    );
  }

  const openAddDialog = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setOpen(true);
  };

  const openEditDialog = (app) => {
    setEditingId(app.id);
    setForm({ company: app.company, role: app.role, portal: app.portal || '', date: app.date, status: app.status, notes: app.notes || '' });
    setOpen(true);
  };

  const saveApp = async () => {
    if (!form.company || !form.role) return;
    setSaving(true);
    try {
      if (editingId) {
        await store.editApp(editingId, form);
      } else {
        await store.addApp(form);
      }
      setOpen(false);
      setEditingId(null);
      setForm(EMPTY_FORM);
    } catch {
      // error toast already shown by the store — keep the dialog open so the user doesn't lose their input
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await store.deleteApp(id);
    } catch {
      // error toast already shown by the store
    }
  };

  const changeStatus = async (id, status) => {
    const prevApps = store.apps;
    store.setApps(prev => prev.map(a => a.id === id ? { ...a, status } : a));
    try {
      await store.updateStatus(id, status);
    } catch {
      store.setApps(prevApps);
    }
  };

  const counts = { total: apps.length, interview: apps.filter(a => ['interview', 'offer'].includes(a.status)).length, pending: apps.filter(a => ['applied', 'viewed'].includes(a.status)).length, rejected: apps.filter(a => a.status === 'rejected').length };

  const isSearching = search.trim().length > 0;
  const matchesSearch = (a) => !isSearching || a.company.toLowerCase().includes(search.toLowerCase()) || a.role.toLowerCase().includes(search.toLowerCase());

  const onDragEnd = (result) => {
    const { source, destination } = result;
    if (!destination) return;
    if (source.droppableId === destination.droppableId && source.index === destination.index) return;

    const prevApps = apps;
    let movedId = null;
    let newStatus = null;

    store.setApps(prev => {
      const grouped = {};
      COLUMNS.forEach(c => { grouped[c.id] = prev.filter(a => a.status === c.id); });

      const sourceList = Array.from(grouped[source.droppableId]);
      const [moved] = sourceList.splice(source.index, 1);
      grouped[source.droppableId] = sourceList;

      if (source.droppableId === destination.droppableId) {
        sourceList.splice(destination.index, 0, moved);
      } else {
        movedId = moved.id;
        newStatus = destination.droppableId;
        const destList = Array.from(grouped[destination.droppableId]);
        destList.splice(destination.index, 0, { ...moved, status: destination.droppableId });
        grouped[destination.droppableId] = destList;
      }

      return COLUMNS.flatMap(c => grouped[c.id]);
    });

    if (movedId && newStatus) {
      store.updateStatus(movedId, newStatus).catch(() => {
        store.setApps(prevApps);
      });
    }
  };

  return (
    <div className="p-6 md:p-8">
      {/* Header */}
      <div className="flex items-start justify-between mb-6 flex-wrap gap-3">
        <div>
          <h1 className="font-body text-2xl md:text-3xl font-bold">Application Tracker</h1>
          <p className="text-muted-foreground text-sm">Track every job application in one place</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search company or role..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="pl-8 w-56"
            />
          </div>
          <button onClick={openAddDialog} className="inline-flex items-center gap-1.5 bg-primary text-primary-foreground px-4 py-2 rounded-[10px] text-xs font-semibold hover:opacity-90 transition-all whitespace-nowrap">
            <Plus size={14} /> Add Application
          </button>
        </div>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="bg-card border-border">
          <DialogHeader>
            <DialogTitle className="font-body">{editingId ? 'Edit Application' : 'Add Application'}</DialogTitle>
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
            <button
              onClick={saveApp}
              disabled={saving}
              className="w-full flex items-center justify-center gap-2 bg-primary text-primary-foreground py-2.5 rounded-[10px] text-sm font-semibold hover:opacity-90 transition-all disabled:opacity-50"
            >
              {saving && <Loader2 size={14} className="animate-spin" />}
              {saving ? 'Saving...' : (editingId ? 'Save Changes' : 'Save Application')}
            </button>
          </div>
        </DialogContent>
      </Dialog>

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
      <DragDropContext onDragEnd={onDragEnd}>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3 overflow-x-auto pb-4">
          {COLUMNS.map(col => {
            const items = apps.filter(a => a.status === col.id);
            const visibleItems = items.filter(matchesSearch);
            return (
              <div key={col.id} className="bg-card border border-border rounded-2xl min-h-[300px] overflow-hidden">
                <div className={`px-3.5 py-2.5 text-xs font-semibold border-b border-border flex items-center justify-between ${col.cls}`}>
                  <span>{col.label}</span>
                  <span className="opacity-60">{items.length}</span>
                </div>
                <Droppable droppableId={col.id}>
                  {(provided, snapshot) => (
                    <div
                      ref={provided.innerRef}
                      {...provided.droppableProps}
                      className={`p-2.5 space-y-2 min-h-[260px] transition-colors ${snapshot.isDraggingOver ? 'bg-primary/5' : ''}`}
                    >
                      {visibleItems.length === 0 && (
                        <p className="text-center py-5 text-xs text-muted-foreground">
                          {isSearching ? 'No matches' : 'No applications'}
                        </p>
                      )}
                      {items.map((app, idx) => {
                        if (!matchesSearch(app)) return null;
                        return (
                          <Draggable key={app.id} draggableId={String(app.id)} index={idx} isDragDisabled={isSearching}>
                            {(dragProvided, dragSnapshot) => (
                              <motion.div
                                ref={dragProvided.innerRef}
                                {...dragProvided.draggableProps}
                                {...dragProvided.dragHandleProps}
                                initial={{ opacity: 0, y: 8 }}
                                animate={{ opacity: 1, y: 0 }}
                                className={`bg-secondary border border-border rounded-[10px] p-3 relative group ${dragSnapshot.isDragging ? 'shadow-lg ring-1 ring-primary/40' : ''}`}
                              >
                                <div className="absolute top-2 right-2 flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-all">
                                  <button onClick={() => openEditDialog(app)} className="text-muted-foreground hover:text-primary text-xs">
                                    <Pencil size={12} />
                                  </button>
                                  <button onClick={() => handleDelete(app.id)} className="text-muted-foreground hover:text-aiq-red text-xs">✕</button>
                                </div>
                                <div className="font-semibold text-[13px] pr-10">{app.company}</div>
                                <div className="text-[11px] text-muted-foreground mb-2">{app.role}</div>
                                <div className="flex items-center justify-between">
                                  <span className="bg-muted px-2 py-0.5 rounded-full text-[10px] text-muted-foreground">{app.portal || 'Direct'}</span>
                                  <span className="text-[10px] text-muted-foreground">{app.date}</span>
                                </div>
                                {app.notes && <div className="text-[11px] text-muted-foreground mt-2 leading-snug">{app.notes}</div>}
                                <select
                                  value={app.status}
                                  onChange={e => changeStatus(app.id, e.target.value)}
                                  onPointerDown={e => e.stopPropagation()}
                                  className="w-full bg-muted border border-border rounded-md text-muted-foreground px-2 py-1 text-[11px] mt-2 cursor-pointer font-body outline-none"
                                >
                                  {COLUMNS.map(c => <option key={c.id} value={c.id}>{c.id[0].toUpperCase() + c.id.slice(1)}</option>)}
                                </select>
                              </motion.div>
                            )}
                          </Draggable>
                        );
                      })}
                      {provided.placeholder}
                    </div>
                  )}
                </Droppable>
              </div>
            );
          })}
        </div>
      </DragDropContext>
    </div>
  );
}
