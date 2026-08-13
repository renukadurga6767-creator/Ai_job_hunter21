import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, FileText, BarChart3, ClipboardList, Send, CreditCard, Zap, UserCircle, PenLine } from 'lucide-react';

const navItems = [
  { path: '/', label: 'Home', icon: Home },
  { path: '/builder', label: 'Resume Builder', icon: FileText },
  { path: '/resume-editor', label: 'Resume Editor', icon: PenLine },
  { path: '/ats', label: 'ATS Analyzer', icon: BarChart3 },
  { path: '/tracker', label: 'App Tracker', icon: ClipboardList },
  { path: '/auto-apply', label: 'Auto Apply', icon: Send },
  { path: '/pricing', label: 'Pricing', icon: CreditCard },
  { path: '/account', label: 'Account', icon: UserCircle },
];

export default function Sidebar() {
  const location = useLocation();

  return (
    <aside className="hidden md:flex w-60 min-w-[240px] h-screen bg-sidebar flex-col border-r border-border sticky top-0">
      <div className="px-5 pt-6 pb-5 border-b border-border">
        <h1 className="font-body text-[22px] font-bold tracking-tight text-foreground">
          Apply<span className="text-primary">IQ</span>
        </h1>
        <p className="text-[11px] text-muted-foreground font-medium mt-0.5">AI Career Intelligence 🇮🇳</p>
      </div>

      <nav className="flex-1 py-3">
        {navItems.map(item => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center gap-3 px-5 py-[11px] text-[13px] font-medium border-l-[3px] transition-all duration-200 ${
                isActive
                  ? 'bg-primary/10 text-primary border-l-primary'
                  : 'text-muted-foreground border-l-transparent hover:bg-secondary hover:text-foreground'
              }`}
            >
              <Icon size={18} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="p-5 border-t border-border">
        <Link
          to="/pricing"
          className="w-full flex items-center justify-center gap-2 bg-gradient-to-br from-primary to-purple-500 text-white border-none py-[11px] rounded-[10px] text-[13px] font-semibold hover:opacity-90 transition-all duration-200 hover:-translate-y-0.5"
        >
          <Zap size={14} />
          Upgrade to Pro
        </Link>
      </div>
    </aside>
  );
}