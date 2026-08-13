import React, { useState } from 'react';
import { useAuth } from '@/lib/AuthContext';
import { base44 } from '@/api/base44Client';
import { User, Mail, Shield, LogOut, Save, Loader2, Bell, Palette, Trash2 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import FormCard from '@/components/shared/FormCard';

export default function Account() {
  const { user, logout } = useAuth();
  const [saving, setSaving] = useState(false);
  const [displayName, setDisplayName] = useState(user?.full_name || '');

  const handleSave = async () => {
    setSaving(true);
    try {
      await base44.auth.updateMe({ full_name: displayName });
      toast.success('Profile updated!');
    } catch {
      toast.error('Failed to save changes');
    } finally {
      setSaving(false);
    }
  };

  const initials = user?.full_name
    ? user.full_name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
    : user?.email?.[0]?.toUpperCase() || 'U';

  return (
    <div className="max-w-2xl mx-auto px-5 py-8">
      {/* Avatar */}
      <div className="flex items-center gap-5 mb-8">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-purple-500 flex items-center justify-center text-2xl font-bold text-white">
          {initials}
        </div>
        <div>
          <h1 className="text-xl font-bold font-body">{user?.full_name || 'Your Account'}</h1>
          <p className="text-sm text-muted-foreground">{user?.email}</p>
          <span className="inline-block mt-1 text-[11px] font-semibold uppercase tracking-wider text-primary bg-primary/10 border border-primary/20 px-2 py-0.5 rounded-full">
            {user?.role || 'user'}
          </span>
        </div>
      </div>

      {/* Profile Info */}
      <FormCard icon={<User size={16} className="text-primary" />} title="Profile">
        <div className="space-y-3">
          <div>
            <label className="text-xs text-muted-foreground mb-1.5 block">Display Name</label>
            <Input
              value={displayName}
              onChange={e => setDisplayName(e.target.value)}
              placeholder="Your full name"
            />
          </div>
          <div>
            <label className="text-xs text-muted-foreground mb-1.5 block">Email</label>
            <Input value={user?.email || ''} disabled className="opacity-60" />
          </div>
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex items-center gap-2 bg-primary text-primary-foreground px-5 py-2.5 rounded-[10px] text-sm font-semibold hover:opacity-90 transition-all disabled:opacity-50"
          >
            {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </FormCard>

      {/* Account Info */}
      <FormCard icon={<Shield size={16} className="text-primary" />} title="Account Details">
        <div className="space-y-3 text-sm">
          <div className="flex justify-between py-2.5 border-b border-border">
            <span className="text-muted-foreground">Account ID</span>
            <span className="font-mono text-xs text-foreground">{user?.id?.slice(0, 12)}...</span>
          </div>
          <div className="flex justify-between py-2.5 border-b border-border">
            <span className="text-muted-foreground">Role</span>
            <span className="capitalize text-foreground">{user?.role || 'user'}</span>
          </div>
          <div className="flex justify-between py-2.5">
            <span className="text-muted-foreground">Member Since</span>
            <span className="text-foreground">
              {user?.created_date ? new Date(user.created_date).toLocaleDateString('en-IN', { year: 'numeric', month: 'short' }) : '—'}
            </span>
          </div>
        </div>
      </FormCard>

      {/* Notifications Preferences */}
      <FormCard icon={<Bell size={16} className="text-primary" />} title="Notifications">
        <div className="space-y-3">
          {[
            { label: 'Resume optimization tips', sub: 'Weekly AI-powered suggestions' },
            { label: 'Application reminders', sub: 'Follow-up nudges for your job tracker' },
            { label: 'Product updates', sub: 'New features and improvements' },
          ].map(item => (
            <div key={item.label} className="flex items-center justify-between py-2 border-b border-border last:border-0">
              <div>
                <p className="text-sm font-medium">{item.label}</p>
                <p className="text-xs text-muted-foreground">{item.sub}</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" defaultChecked className="sr-only peer" />
                <div className="w-9 h-5 bg-secondary border border-border peer-checked:bg-primary rounded-full peer peer-focus:ring-0 transition-all after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:after:translate-x-4" />
              </label>
            </div>
          ))}
        </div>
      </FormCard>

      {/* Danger Zone */}
      <FormCard icon={<Trash2 size={16} className="text-destructive" />} title="Danger Zone">
        <div className="space-y-3">
          <p className="text-sm text-muted-foreground">Signing out will end your current session.</p>
          <button
            onClick={() => logout()}
            className="flex items-center gap-2 border border-destructive/50 text-destructive px-5 py-2.5 rounded-[10px] text-sm font-semibold hover:bg-destructive/10 transition-all"
          >
            <LogOut size={14} />
            Sign Out
          </button>
        </div>
      </FormCard>
    </div>
  );
}