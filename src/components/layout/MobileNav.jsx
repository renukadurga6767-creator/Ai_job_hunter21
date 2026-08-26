import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, FileText, BarChart3, ClipboardList, Send, CreditCard, UserCircle, PenLine, Menu } from 'lucide-react';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetClose } from '@/components/ui/sheet';

const primaryItems = [
  { path: '/', label: 'Home', icon: Home },
  { path: '/builder', label: 'Resume', icon: FileText },
  { path: '/ats', label: 'ATS', icon: BarChart3 },
  { path: '/tracker', label: 'Tracker', icon: ClipboardList },
];

const moreItems = [
  { path: '/resume-editor', label: 'Resume Editor', icon: PenLine },
  { path: '/auto-apply', label: 'Auto Apply', icon: Send },
  { path: '/pricing', label: 'Pricing', icon: CreditCard },
  { path: '/account', label: 'Account', icon: UserCircle },
];

export default function MobileNav() {
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const isMoreActive = moreItems.some(item => item.path === location.pathname);

  return (
    <>
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-background/95 backdrop-blur-xl border-t border-border z-50 px-1 pb-4 pt-2">
        <div className="flex">
          {primaryItems.map(item => {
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
          <button
            onClick={() => setOpen(true)}
            className={`flex-1 flex flex-col items-center gap-1 py-1.5 text-[10px] font-semibold uppercase tracking-wider transition-colors ${
              isMoreActive ? 'text-primary' : 'text-muted-foreground'
            }`}
          >
            <Menu size={20} />
            More
          </button>
        </div>
      </nav>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="bottom" className="md:hidden border-border rounded-t-2xl">
          <SheetHeader>
            <SheetTitle className="font-body text-left">More</SheetTitle>
          </SheetHeader>
          <div className="grid grid-cols-2 gap-2 mt-4">
            {moreItems.map(item => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <SheetClose asChild key={item.path}>
                  <Link
                    to={item.path}
                    className={`flex items-center gap-2.5 rounded-xl border px-4 py-3.5 text-sm font-medium transition-colors ${
                      isActive
                        ? 'border-primary bg-primary/10 text-primary'
                        : 'border-border text-foreground hover:border-primary/50'
                    }`}
                  >
                    <Icon size={17} />
                    {item.label}
                  </Link>
                </SheetClose>
              );
            })}
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
