import React, { useState, useRef, useEffect } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { Bell, Settings, LogOut, User, Zap, ChevronRight, X, LogIn } from 'lucide-react';
import { useAuth } from '@/lib/AuthContext';

const pageTitles = {
  '/': 'Home',
  '/builder': 'Resume Builder',
  '/ats': 'ATS Analyzer',
  '/tracker': 'App Tracker',
  '/auto-apply': 'Auto Apply',
  '/pricing': 'Pricing',
  '/account': 'Account',
  '/settings': 'Settings',
};

const NOTIFICATIONS = [
  { id: 1, icon: '🎯', title: 'Boost your ATS score', body: 'Your last resume scored 62. Try the optimizer!', time: '2h ago', unread: true },
  { id: 2, icon: '📋', title: 'Follow up reminder', body: "It's been 7 days since you applied to Infosys.", time: '1d ago', unread: true },
  { id: 3, icon: '✨', title: 'New templates added', body: '5 fresh resume templates are now available.', time: '3d ago', unread: false },
  { id: 4, icon: '🚀', title: 'Auto Apply is live!', body: 'Generate cover letters instantly for any job.', time: '1w ago', unread: false },
];

function useClickOutside(ref, handler) {
  useEffect(() => {
    const listener = (e) => { if (!ref.current || ref.current.contains(e.target)) return; handler(); };
    document.addEventListener('mousedown', listener);
    return () => document.removeEventListener('mousedown', listener);
  }, [ref, handler]);
}

export default function Topbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const title = pageTitles[location.pathname] || 'ApplyIQ';

  const [showNotif, setShowNotif] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [notifications, setNotifications] = useState(NOTIFICATIONS);

  const notifRef = useRef(null);
  const settingsRef = useRef(null);

  useClickOutside(notifRef, () => setShowNotif(false));
  useClickOutside(settingsRef, () => setShowSettings(false));

  const unreadCount = notifications.filter(n => n.unread).length;
  const initials = user?.full_name
    ? user.full_name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
    : user?.email?.[0]?.toUpperCase() || 'U';

  const markAllRead = () => setNotifications(n => n.map(x => ({ ...x, unread: false })));
  const dismiss = (id) => setNotifications(n => n.filter(x => x.id !== id));

  return (
    <header className="flex items-center justify-between px-6 md:px-8 py-4 bg-background/80 backdrop-blur-xl border-b border-border sticky top-0 z-50">
      <div className="font-body text-lg font-semibold text-foreground">{title}</div>

      <div className="flex items-center gap-2">

        {!user ? (
          <Link
            to="/login"
            className="inline-flex items-center gap-1.5 bg-primary text-primary-foreground px-4 py-2 rounded-[10px] text-xs font-semibold hover:opacity-90 transition-all"
          >
            <LogIn size={14} /> Sign In
          </Link>
        ) : (
        <>
        {/* Notifications */}
        <div className="relative" ref={notifRef}>
          <button
            onClick={() => { setShowNotif(v => !v); setShowSettings(false); }}
            className="relative w-9 h-9 rounded-[10px] bg-secondary border border-border flex items-center justify-center text-muted-foreground hover:border-primary hover:text-primary transition-all duration-200"
          >
            <Bell size={17} />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-primary text-primary-foreground text-[9px] font-bold rounded-full flex items-center justify-center">
                {unreadCount}
              </span>
            )}
          </button>

          {showNotif && (
            <div className="absolute right-0 top-12 w-80 bg-card border border-border rounded-2xl shadow-2xl shadow-black/40 overflow-hidden z-[200]">
              <div className="flex items-center justify-between px-4 py-3 border-b border-border">
                <span className="text-sm font-semibold">Notifications</span>
                {unreadCount > 0 && (
                  <button onClick={markAllRead} className="text-[11px] text-primary hover:underline">Mark all read</button>
                )}
              </div>
              <div className="max-h-72 overflow-y-auto">
                {notifications.length === 0 ? (
                  <div className="py-10 text-center text-sm text-muted-foreground">All caught up! 🎉</div>
                ) : notifications.map(n => (
                  <div key={n.id} className={`flex items-start gap-3 px-4 py-3 border-b border-border last:border-0 ${n.unread ? 'bg-primary/5' : ''}`}>
                    <span className="text-lg shrink-0 mt-0.5">{n.icon}</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold leading-tight">{n.title}</p>
                      <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">{n.body}</p>
                      <p className="text-[10px] text-muted-foreground mt-1">{n.time}</p>
                    </div>
                    <button onClick={() => dismiss(n.id)} className="text-muted-foreground hover:text-foreground shrink-0">
                      <X size={12} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Settings */}
        <div className="relative" ref={settingsRef}>
          <button
            onClick={() => { setShowSettings(v => !v); setShowNotif(false); }}
            className="w-9 h-9 rounded-[10px] bg-secondary border border-border flex items-center justify-center text-muted-foreground hover:border-primary hover:text-primary transition-all duration-200"
          >
            <Settings size={17} />
          </button>

          {showSettings && (
            <div className="absolute right-0 top-12 w-56 bg-card border border-border rounded-2xl shadow-2xl shadow-black/40 overflow-hidden z-[200]">
              <div className="px-3 py-2 border-b border-border">
                <p className="text-xs text-muted-foreground font-semibold uppercase tracking-wider">Quick Actions</p>
              </div>
              {[
                { icon: User, label: 'My Account', action: () => { navigate('/account'); setShowSettings(false); } },
                { icon: Zap, label: 'Upgrade Plan', action: () => { navigate('/pricing'); setShowSettings(false); } },
              ].map(({ icon: Icon, label, action }) => (
                <button key={label} onClick={action} className="w-full flex items-center justify-between px-4 py-3 text-sm hover:bg-secondary transition-colors border-b border-border last:border-0">
                  <div className="flex items-center gap-2.5">
                    <Icon size={15} className="text-muted-foreground" />
                    {label}
                  </div>
                  <ChevronRight size={13} className="text-muted-foreground" />
                </button>
              ))}
              <button
                onClick={() => logout()}
                className="w-full flex items-center gap-2.5 px-4 py-3 text-sm text-destructive hover:bg-destructive/10 transition-colors"
              >
                <LogOut size={15} />
                Sign Out
              </button>
            </div>
          )}
        </div>

        {/* Avatar → Account */}
        <button
          onClick={() => navigate('/account')}
          className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-purple-500 flex items-center justify-center text-[13px] font-bold text-white hover:ring-2 hover:ring-primary hover:ring-offset-2 hover:ring-offset-background transition-all"
          title="My Account"
        >
          {initials}
        </button>
        </>
        )}
      </div>
    </header>
  );
}