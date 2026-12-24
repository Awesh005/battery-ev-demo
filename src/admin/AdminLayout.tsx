import React, { useState } from 'react';
import { NavLink, Outlet, Navigate, useLocation, Link } from 'react-router-dom';
import { Menu, X, LogOut, ExternalLink, Shield } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { BrandLogo } from '../components/BrandLogo';
import { ADMIN_NAV_ITEMS, canAccess } from './adminNav';
import { cn } from '../utils/format';

export const AdminLayout: React.FC = () => {
  const session = useAppStore((s) => s.adminSession);
  const adminLogout = useAppStore((s) => s.adminLogout);
  const settings = useAppStore((s) => s.settings);
  const { pathname } = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  if (!session) {
    return <Navigate to="/admin/login" replace />;
  }

  const allowedNav = ADMIN_NAV_ITEMS.filter((i) => i.roles.includes(session.role));
  const permitted = canAccess(session.role, pathname);

  const sidebarContent = (
    <div className="flex h-full flex-col bg-navy text-slate-200">
      <div className="flex h-16 items-center justify-between border-b border-white/10 px-4">
        <Link to="/admin" onClick={() => setSidebarOpen(false)}>
          <BrandLogo variant="light" logoUrl={settings.logoUrl} />
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 lg:hidden"
          aria-label="Close sidebar"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="thin-scroll flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {allowedNav.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-volt text-navy font-semibold shadow-sm'
                    : 'text-slate-300 hover:bg-white/10 hover:text-white',
                )
              }
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="border-t border-white/10 p-3 space-y-2">
        <div className="flex items-center gap-2.5 rounded-xl bg-white/5 px-3 py-2.5">
          <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-volt/20 text-xs font-bold text-volt">
            {session.name.slice(0, 2).toUpperCase()}
          </span>
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold text-white">{session.name}</p>
            <p className="truncate text-[11px] text-slate-400">{session.roleLabel}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={adminLogout}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 px-3 py-2 text-xs font-semibold text-slate-200 hover:bg-white/10"
        >
          <LogOut className="h-3.5 w-3.5" />
          Sign out
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-surface">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 lg:block sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Sidebar Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-navy-950/60" onClick={() => setSidebarOpen(false)} />
          <aside className="relative z-10 h-full w-64 max-w-[82vw] shadow-elevated">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white/95 px-4 backdrop-blur sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-navy lg:hidden"
              aria-label="Open sidebar"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <p className="truncate font-display text-sm font-semibold text-navy sm:text-base">
                {allowedNav.find((i) => (i.end ? pathname === i.to : pathname.startsWith(i.to)))?.label || 'Admin Panel'}
              </p>
              <p className="hidden text-[11px] text-slate-500 sm:block">
                {settings.legalName} · Role: {session.roleLabel}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link to="/" className="btn-ghost text-xs">
              <ExternalLink className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">View Website</span>
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 pb-24 sm:p-6 sm:pb-24">
          {permitted ? (
            <Outlet />
          ) : (
            <div className="card mx-auto mt-10 max-w-md p-8 text-center">
              <Shield className="mx-auto h-10 w-10 text-amber-500" />
              <h2 className="mt-3 font-display text-lg font-bold text-navy">Restricted for {session.roleLabel}</h2>
              <p className="mt-1 text-sm text-slate-600">
                Your current demo role does not have access to this module. Sign out and choose Super Admin to preview all modules.
              </p>
              <button type="button" onClick={adminLogout} className="btn-navy mt-5">
                Switch Role
              </button>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};
