import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Globe, LayoutDashboard, Smartphone } from 'lucide-react';
import { cn } from '../utils/format';

/**
 * Floating demo mode switcher (Website | Admin | Customer App)
 * + persistent subtle "Demo, sample data" indicator.
 */
export const DemoHelpers: React.FC = () => {
  const { pathname } = useLocation();
  const active = pathname.startsWith('/admin')
    ? 'admin'
    : pathname.startsWith('/app')
      ? 'app'
      : 'website';

  const tabs = [
    { id: 'website', label: 'Website', to: '/', icon: Globe },
    { id: 'admin', label: 'Admin', to: '/admin', icon: LayoutDashboard },
    { id: 'app', label: 'Customer App', to: '/app', icon: Smartphone },
  ] as const;

  return (
    <>
      {/* Persistent subtle Demo badge — stacked above switcher on right so it never overlaps Admin sidebar Sign out */}
      <div
        className="pointer-events-none fixed bottom-14 right-3 z-40 hidden items-center gap-1.5 rounded-full border border-amber-300/80 bg-amber-50/95 px-2.5 py-0.5 text-[10px] font-semibold text-amber-900 shadow-soft backdrop-blur sm:inline-flex"
        aria-label="Demo sample data notice"
      >
        <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
        Demo, sample data
      </div>

      {/* Floating switcher pill */}
      <nav
        aria-label="Demo platform switcher"
        className="fixed bottom-3 right-3 z-40 inline-flex items-center gap-1 rounded-full border border-navy/15 bg-navy/95 p-1 shadow-elevated backdrop-blur-md"
      >
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = active === tab.id;
          return (
            <Link
              key={tab.id}
              to={tab.to}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-all whitespace-nowrap',
                isActive
                  ? 'bg-volt text-navy shadow-sm'
                  : 'text-slate-200 hover:bg-white/10 hover:text-white',
              )}
            >
              <Icon className="h-3.5 w-3.5" />
              <span className={cn(tab.id === 'app' ? 'hidden xs:inline sm:inline' : 'inline')}>
                {tab.label}
              </span>
            </Link>
          );
        })}
      </nav>
    </>
  );
};
