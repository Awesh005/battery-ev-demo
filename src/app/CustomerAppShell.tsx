import React, { useState } from 'react';
import { Home, ShoppingBag, ShieldCheck, Wrench, User, Bell, X, CheckCheck } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { BrandLogo } from '../components/BrandLogo';
import { SeoHead } from '../components/SeoHead';
import { AppLoginView } from './AppLoginView';
import { AppHomeView } from './AppHomeView';
import { AppProductsView } from './AppProductsView';
import { AppMyProductsView } from './AppMyProductsView';
import { AppServiceView } from './AppServiceView';
import { AppProfileView } from './AppProfileView';
import { cn, formatDateTime } from '../utils/format';

export type AppTab = 'home' | 'products' | 'myproducts' | 'service' | 'profile';

export const CustomerAppShell: React.FC = () => {
  const customerSessionId = useAppStore((s) => s.customerSessionId);
  const customers = useAppStore((s) => s.customers);
  const allNotifications = useAppStore((s) => s.notifications);
  const markNotificationRead = useAppStore((s) => s.markNotificationRead);
  const markAllNotificationsRead = useAppStore((s) => s.markAllNotificationsRead);
  const settings = useAppStore((s) => s.settings);

  const customer = React.useMemo(
    () => customers.find((c) => c.id === customerSessionId),
    [customers, customerSessionId],
  );
  const notifications = React.useMemo(
    () => allNotifications.filter((n) => n.customerId === customerSessionId),
    [allNotifications, customerSessionId],
  );

  const [activeTab, setActiveTab] = useState<AppTab>('home');
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);
  const [notifOpen, setNotifOpen] = useState(false);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const openProduct = (slug: string) => {
    setSelectedSlug(slug);
    setActiveTab('products');
  };

  const TABS: Array<{ id: AppTab; label: string; icon: typeof Home }> = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'products', label: 'Products', icon: ShoppingBag },
    { id: 'myproducts', label: 'My Products', icon: ShieldCheck },
    { id: 'service', label: 'Service', icon: Wrench },
    { id: 'profile', label: 'Profile', icon: User },
  ];

  const isLoggedIn = Boolean(customerSessionId && customer);

  return (
    <div className="min-h-screen bg-gradient-to-br from-navy-950 via-navy to-navy-800 md:flex md:items-center md:justify-center md:gap-10 md:px-6 md:py-6 md:pb-16">
      <SeoHead
        title="Customer App Preview — EV SIGMA"
        description="Interactive mobile preview of the EV SIGMA customer app: OTP login, booking, warranty certificate PDF, and service ticket timeline."
      />

      {/* Desktop contextual guide beside phone */}
      <div className="hidden lg:block max-w-xs text-white space-y-4">
        <BrandLogo variant="light" logoUrl={settings.logoUrl} />
        <h1 className="font-display text-2xl font-bold leading-snug">
          Customer Mobile App Preview
        </h1>
        <p className="text-sm leading-relaxed text-slate-300">
          This web preview simulates the upcoming Android &amp; iOS apps. Every action syncs live with the Admin Panel.
        </p>
        <div className="space-y-2.5 rounded-2xl border border-white/10 bg-white/5 p-4 text-xs text-slate-200">
          <p className="font-semibold text-volt">Try these demo flows:</p>
          <p>1. Sign in with OTP <code className="rounded bg-white/15 px-1.5 py-0.5 font-semibold text-white">123456</code></p>
          <p>2. Register a warranty under <strong>My Products</strong> → approve it in Admin → download Certificate PDF</p>
          <p>3. Raise a ticket in <strong>Service</strong> → assign &amp; resolve in Admin → see live timeline</p>
          <p>4. Update a booking status in Admin → tap the bell icon here for the notification</p>
        </div>
        <p className="text-[11px] text-slate-400">
          Web preview only · Final Android and iOS builds are a later phase · Built by {settings.developerName}
        </p>
      </div>

      {/* Phone Frame on md+, full-screen on mobile */}
      <div className="relative flex h-[100dvh] w-full flex-col bg-surface md:h-[780px] md:max-h-[90vh] md:w-[400px] md:rounded-[2.8rem] md:border-[10px] md:border-slate-900 md:shadow-2xl overflow-hidden">
        {/* Desktop top notch bar */}
        <div className="hidden md:flex items-center justify-between bg-navy px-6 pt-2.5 pb-1 text-[11px] font-semibold text-white">
          <span>9:41</span>
          <span className="h-4 w-24 rounded-full bg-slate-950/90" />
          <span>5G · 98%</span>
        </div>

        {/* App content */}
        {!isLoggedIn ? (
          <AppLoginView />
        ) : (
          <>
            {/* Top Header */}
            <header className="flex h-14 shrink-0 items-center justify-between border-b border-slate-200/80 bg-white px-4">
              <div className="flex items-center gap-2">
                <BrandLogo compact logoUrl={settings.logoUrl} />
                <div className="leading-tight">
                  <p className="font-display text-sm font-bold text-navy">EV <span className="text-volt-600">SIGMA</span></p>
                  <p className="text-[10px] text-slate-500">Hi, {customer!.name.split(' ')[0]} · Demo App</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setNotifOpen(true)}
                className="relative inline-flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-navy hover:bg-slate-200"
                aria-label="Open notifications"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute -right-0.5 -top-0.5 inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">
                    {unreadCount}
                  </span>
                )}
              </button>
            </header>

            {/* Scrollable Body */}
            <main className="no-scrollbar flex-1 overflow-y-auto px-4 py-4 pb-6">
              {activeTab === 'home' && (
                <AppHomeView
                  customer={customer!}
                  onNavigateTab={setActiveTab}
                  onOpenProduct={openProduct}
                  onOpenNotifications={() => setNotifOpen(true)}
                />
              )}
              {activeTab === 'products' && (
                <AppProductsView
                  customer={customer!}
                  selectedSlug={selectedSlug}
                  onSelectSlug={setSelectedSlug}
                  onBooked={() => setActiveTab('myproducts')}
                />
              )}
              {activeTab === 'myproducts' && <AppMyProductsView customer={customer!} />}
              {activeTab === 'service' && <AppServiceView customer={customer!} />}
              {activeTab === 'profile' && <AppProfileView customer={customer!} />}
            </main>

            {/* Bottom Tab Navigation */}
            <nav
              aria-label="App bottom tabs"
              className="grid shrink-0 grid-cols-5 border-t border-slate-200 bg-white px-1 py-1.5 pb-14 md:pb-2"
            >
              {TABS.map((t) => {
                const Icon = t.icon;
                const active = activeTab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      if (t.id === 'products') setSelectedSlug(null);
                      setActiveTab(t.id);
                    }}
                    className={cn(
                      'flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[10px] font-semibold transition-colors',
                      active ? 'text-navy' : 'text-slate-400 hover:text-slate-600',
                    )}
                  >
                    <span
                      className={cn(
                        'inline-flex h-7 w-10 items-center justify-center rounded-full transition-colors',
                        active ? 'bg-volt/25 text-navy' : '',
                      )}
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="truncate max-w-full">{t.label}</span>
                  </button>
                );
              })}
            </nav>

            {/* In-App Notifications Sheet */}
            {notifOpen && (
              <div className="absolute inset-0 z-30 flex flex-col bg-white">
                <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
                  <div>
                    <h2 className="font-display text-sm font-bold text-navy">Notifications</h2>
                    <p className="text-[11px] text-slate-500">{unreadCount} unread updates</p>
                  </div>
                  <div className="flex items-center gap-2">
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={() => markAllNotificationsRead(customer!.id)}
                        className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-navy"
                      >
                        <CheckCheck className="h-3.5 w-3.5" /> Read all
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setNotifOpen(false)}
                      className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
                      aria-label="Close notifications"
                    >
                      <X className="h-5 w-5" />
                    </button>
                  </div>
                </div>
                <div className="no-scrollbar flex-1 overflow-y-auto divide-y divide-slate-100 p-3 space-y-2">
                  {notifications.length === 0 ? (
                    <p className="py-12 text-center text-xs text-slate-500">No notifications yet.</p>
                  ) : (
                    notifications.map((n) => (
                      <button
                        key={n.id}
                        type="button"
                        onClick={() => markNotificationRead(n.id)}
                        className={cn(
                          'w-full rounded-xl p-3 text-left transition-colors border',
                          n.read ? 'border-slate-100 bg-white' : 'border-volt/40 bg-volt-50/70',
                        )}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-xs font-bold text-navy">{n.title}</p>
                          {!n.read && <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-volt" />}
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-slate-600">{n.message}</p>
                        <p className="mt-1.5 text-[10px] text-slate-400">{formatDateTime(n.createdAt)}</p>
                      </button>
                    ))
                  )}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};
