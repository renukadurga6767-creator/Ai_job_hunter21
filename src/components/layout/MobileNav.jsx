import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, FileText, BarChart3, ClipboardList, UserCircle, PenLine } from 'lucide-react';

const items = [
  { path: '/', label: 'Home', icon: Home },
  { path: '/builder', label: 'Resume', icon: FileText },
  { path: '/resume-editor', label: 'Editor', icon: PenLine },
  { path: '/ats', label: 'ATS', icon: BarChart3 },
  { path: '/account', label: 'Account', icon: UserCircle },
];

export default function MobileNav() {
  const location = useLocation();

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-background/95 backdrop-blur-xl border-t border-border z-50 px-1 pb-4 pt-2">
      <div className="flex">
        {items.map(item => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex-1 flex flex-col items-center gap-1 py-1.5 text-[10px] font-semibold uppercase tracking-wider transition-colors ${
                isActive ? 'text-primary' : 'text-muted-foreground'
              }`}
            >
              <Icon size={20} />
              {item.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}