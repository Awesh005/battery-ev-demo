import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldAlert, ArrowRight, Lock } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { BrandLogo } from '../components/BrandLogo';
import { SeoHead } from '../components/SeoHead';
import type { AdminRole } from '../types';

const ROLE_CARDS: Array<{ role: AdminRole; title: string; access: string; accent: string }> = [
  { role: 'super_admin', title: 'Super Admin', access: 'All 12 modules, CMS, Settings & reset data', accent: 'border-volt/50 bg-volt-50/70' },
  { role: 'sales', title: 'Sales', access: 'Dashboard, Products, Enquiries, Bookings, Stock, Reports', accent: 'border-pulse/40 bg-pulse-50/70' },
  { role: 'service', title: 'Service', access: 'Dashboard, Customers, Warranty, Service Desk, Stock', accent: 'border-indigo-300 bg-indigo-50/70' },
  { role: 'accounts', title: 'Accounts', access: 'Dashboard, Bookings, Payments, Customers, Reports', accent: 'border-amber-300 bg-amber-50/70' },
];

export const AdminLoginPage: React.FC = () => {
  const navigate = useNavigate();
  const staff = useAppStore((s) => s.staff);
  const settings = useAppStore((s) => s.settings);
  const adminLogin = useAppStore((s) => s.adminLogin);
  const adminLoginAsRole = useAppStore((s) => s.adminLoginAsRole);
  const pushToast = useAppStore((s) => s.pushToast);

  const [email, setEmail] = useState('admin@evsigma.in');
  const [password, setPassword] = useState('demo123');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = adminLogin(email, password);
    if (!res.ok) {
      setError(res.error || 'Invalid login');
      return;
    }
    pushToast({ type: 'success', title: 'Signed in to Admin Panel' });
    navigate('/admin');
  };

  const quickLogin = (role: AdminRole, title: string) => {
    adminLoginAsRole(role);
    pushToast({ type: 'success', title: `Signed in as ${title}`, description: 'Demo role permissions applied.' });
    navigate('/admin');
  };

  return (
    <div className="min-h-screen bg-navy flex items-center justify-center p-4 py-10">
      <SeoHead title="Admin Login — EV SIGMA" description="Demo login portal for EV SIGMA Admin Panel." />

      <div className="w-full max-w-4xl grid overflow-hidden rounded-3xl bg-white shadow-elevated md:grid-cols-12">
        {/* Left: One-click role switcher */}
        <div className="bg-surface p-7 sm:p-8 md:col-span-7 border-b md:border-b-0 md:border-r border-slate-200">
          <BrandLogo logoUrl={settings.logoUrl} />
          <h1 className="mt-6 font-display text-2xl font-bold text-navy">Admin Panel Demo Login</h1>
          <p className="mt-1 text-sm text-slate-600">
            Select a role below for one-click access. Sidebar menus and permitted actions adapt automatically to each role.
          </p>

          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            {ROLE_CARDS.map((card) => {
              const user = staff.find((u) => u.role === card.role);
              return (
                <button
                  key={card.role}
                  type="button"
                  onClick={() => quickLogin(card.role, card.title)}
                  className={`group flex flex-col justify-between rounded-2xl border p-4 text-left transition-all hover:-translate-y-0.5 hover:shadow-soft ${card.accent}`}
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="font-display text-sm font-bold text-navy">{card.title}</span>
                      <ArrowRight className="h-4 w-4 text-navy/60 transition-transform group-hover:translate-x-0.5" />
                    </div>
                    <p className="mt-1 text-[11px] font-medium text-slate-700">{user?.email}</p>
                  </div>
                  <p className="mt-3 text-[11px] leading-snug text-slate-600">{card.access}</p>
                </button>
              );
            })}
          </div>

          <div className="mt-6 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <p>
              <span className="font-semibold">Security note:</span> Passwords here (`demo123`) are for client demo preview only. Production deployments require server-side password hashing (e.g., Argon2/bcrypt) and API-enforced RBAC authorization.
            </p>
          </div>
        </div>

        {/* Right: Standard form */}
        <div className="p-7 sm:p-8 md:col-span-5 flex flex-col justify-center">
          <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-navy-50 text-navy">
            <Lock className="h-5 w-5" />
          </div>
          <h2 className="mt-4 font-display text-lg font-semibold text-navy">Sign in with credentials</h2>
          <p className="mt-1 text-xs text-slate-500">Demo password for all accounts: <code className="rounded bg-slate-100 px-1.5 py-0.5 font-semibold text-navy">demo123</code></p>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label className="label" htmlFor="adm-email">Email</label>
              <input
                id="adm-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input"
                required
              />
            </div>
            <div>
              <label className="label" htmlFor="adm-pass">Password</label>
              <input
                id="adm-pass"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="input"
                required
              />
            </div>
            {error && <p className="text-xs font-medium text-rose-600">{error}</p>}
            <button type="submit" className="btn-navy w-full py-2.5">
              Sign in to Admin
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
