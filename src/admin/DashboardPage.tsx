import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import {
  MessageSquareText,
  ShoppingBag,
  PackageCheck,
  IndianRupee,
  Wrench,
  ShieldCheck,
  AlertTriangle,
  Users,
  ArrowRight,
} from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { SeoHead } from '../components/SeoHead';
import { formatDateTime, formatINR, formatINRCompact } from '../utils/format';

export const DashboardPage: React.FC = () => {
  const bookings = useAppStore((s) => s.bookings);
  const enquiries = useAppStore((s) => s.enquiries);
  const payments = useAppStore((s) => s.payments);
  const serviceRequests = useAppStore((s) => s.serviceRequests);
  const warranties = useAppStore((s) => s.warranties);
  const products = useAppStore((s) => s.products);
  const customers = useAppStore((s) => s.customers);
  const activityLog = useAppStore((s) => s.activityLog);

  const [trendMode, setTrendMode] = useState<'monthly' | 'daily'>('monthly');

  const kpis = useMemo(() => {
    const newEnquiries = enquiries.filter((e) => e.status === 'New').length;
    const activeBookings = bookings.filter((b) => b.status !== 'Cancelled').length;
    const deliveredOrders = bookings.filter((b) => b.status === 'Delivered').length;
    const paymentsReceived = payments
      .filter((p) => p.status === 'Success' && p.type !== 'Refund')
      .reduce((sum, p) => sum + p.amount, 0);
    const pendingService = serviceRequests.filter((s) => ['Open', 'Assigned', 'In Progress'].includes(s.status)).length;
    const pendingWarranties = warranties.filter((w) => w.status === 'Pending').length;
    const lowStockItems = products.flatMap((p) =>
      p.variants.filter((v) => v.stockQty <= v.lowStockThreshold).map((v) => ({ product: p, variant: v })),
    );
    const thirtyDaysAgo = Date.now() - 30 * 86400000;
    const newCustomers = customers.filter((c) => new Date(c.createdAt).getTime() >= thirtyDaysAgo).length;

    return {
      newEnquiries,
      activeBookings,
      deliveredOrders,
      paymentsReceived,
      pendingService,
      pendingWarranties,
      lowStockItems,
      newCustomers,
    };
  }, [bookings, enquiries, payments, serviceRequests, warranties, products, customers]);

  const monthlyData = useMemo(() => {
    const months: Array<{ key: string; label: string; revenue: number; bookings: number }> = [];
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const label = d.toLocaleString('en-IN', { month: 'short' });
      months.push({ key, label, revenue: 0, bookings: 0 });
    }
    bookings.forEach((b) => {
      if (b.status === 'Cancelled') return;
      const d = new Date(b.createdAt);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const bucket = months.find((m) => m.key === key);
      if (bucket) {
        bucket.bookings += 1;
        bucket.revenue += b.paidAmount;
      }
    });
    return months;
  }, [bookings]);

  const dailyData = useMemo(() => {
    const days: Array<{ key: string; label: string; revenue: number; bookings: number }> = [];
    const now = new Date();
    for (let i = 13; i >= 0; i--) {
      const d = new Date(now.getTime() - i * 86400000);
      const key = d.toISOString().slice(0, 10);
      const label = d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
      days.push({ key, label, revenue: 0, bookings: 0 });
    }
    bookings.forEach((b) => {
      if (b.status === 'Cancelled') return;
      const key = new Date(b.createdAt).toISOString().slice(0, 10);
      const bucket = days.find((d) => d.key === key);
      if (bucket) {
        bucket.bookings += 1;
        bucket.revenue += b.paidAmount;
      }
    });
    return days;
  }, [bookings]);

  const chartData = trendMode === 'monthly' ? monthlyData : dailyData;

  const cards = [
    { label: 'New enquiries', value: kpis.newEnquiries, sub: `${enquiries.length} total`, icon: MessageSquareText, tone: 'text-sky-600 bg-sky-50', to: '/admin/enquiries' },
    { label: 'Active bookings', value: kpis.activeBookings, sub: `${bookings.length} incl. cancelled`, icon: ShoppingBag, tone: 'text-navy bg-navy-50', to: '/admin/bookings' },
    { label: 'Delivered orders', value: kpis.deliveredOrders, sub: 'Completed deliveries', icon: PackageCheck, tone: 'text-emerald-700 bg-emerald-50', to: '/admin/bookings' },
    { label: 'Payments received', value: formatINRCompact(kpis.paymentsReceived), sub: formatINR(kpis.paymentsReceived), icon: IndianRupee, tone: 'text-volt-700 bg-volt-50', to: '/admin/payments' },
    { label: 'Pending service', value: kpis.pendingService, sub: `${serviceRequests.length} total tickets`, icon: Wrench, tone: 'text-amber-700 bg-amber-50', to: '/admin/service' },
    { label: 'Warranty queue', value: kpis.pendingWarranties, sub: `${warranties.length} registered`, icon: ShieldCheck, tone: 'text-indigo-700 bg-indigo-50', to: '/admin/warranty' },
    { label: 'Low-stock SKUs', value: kpis.lowStockItems.length, sub: 'At or below threshold', icon: AlertTriangle, tone: 'text-rose-700 bg-rose-50', to: '/admin/stock' },
    { label: 'New customers (30d)', value: kpis.newCustomers, sub: `${customers.length} total`, icon: Users, tone: 'text-pulse-700 bg-pulse-50', to: '/admin/customers' },
  ];

  return (
    <div className="space-y-6">
      <SeoHead title="Dashboard — EV SIGMA Admin" description="Real-time KPI dashboard for EV SIGMA demo operations." />

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-navy">Operations Dashboard</h1>
          <p className="mt-0.5 text-sm text-slate-600">
            Live metrics synced with the website and customer app preview.
          </p>
        </div>
        <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 shadow-sm">
          <button
            type="button"
            onClick={() => setTrendMode('monthly')}
            className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold ${trendMode === 'monthly' ? 'bg-navy text-white' : 'text-slate-600'}`}
          >
            Monthly (6M)
          </button>
          <button
            type="button"
            onClick={() => setTrendMode('daily')}
            className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold ${trendMode === 'daily' ? 'bg-navy text-white' : 'text-slate-600'}`}
          >
            Daily (14D)
          </button>
        </div>
      </div>

      {/* 8 KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <Link key={c.label} to={c.to} className="card group p-5 transition-all hover:-translate-y-0.5 hover:shadow-card">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold text-slate-500">{c.label}</p>
                  <p className="tnum mt-2 font-display text-2xl font-bold text-navy">{c.value}</p>
                  <p className="mt-1 text-[11px] text-slate-500">{c.sub}</p>
                </div>
                <span className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${c.tone}`}>
                  <Icon className="h-5 w-5" />
                </span>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Charts Row */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="card p-5 lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-display text-base font-semibold text-navy">
                Collections Trend ({trendMode === 'monthly' ? 'Last 6 Months' : 'Last 14 Days'})
              </h2>
              <p className="text-xs text-slate-500">Confirmed booking payments received (excl. cancelled)</p>
            </div>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#22C55E" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#22C55E" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <YAxis
                  tickFormatter={(v) => formatINRCompact(Number(v))}
                  tick={{ fontSize: 11, fill: '#64748B' }}
                  axisLine={false}
                  tickLine={false}
                  width={60}
                />
                <Tooltip
                  formatter={(v: number) => [formatINR(v), 'Collections']}
                  contentStyle={{ borderRadius: 12, border: '1px solid #E2E8F0', fontSize: 12 }}
                />
                <Area type="monotone" dataKey="revenue" stroke="#16A34A" strokeWidth={2.5} fill="url(#revGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card p-5 lg:col-span-5">
          <div className="mb-4">
            <h2 className="font-display text-base font-semibold text-navy">
              Bookings Volume ({trendMode === 'monthly' ? 'Last 6 Months' : 'Last 14 Days'})
            </h2>
            <p className="text-xs text-slate-500">Order count per period</p>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <Tooltip
                  formatter={(v: number) => [v, 'Bookings']}
                  contentStyle={{ borderRadius: 12, border: '1px solid #E2E8F0', fontSize: 12 }}
                />
                <Bar dataKey="bookings" fill="#0B1B3A" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Bottom Row: Low Stock + Recent Activity */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="card p-5 lg:col-span-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-base font-semibold text-navy">Low-Stock Alerts</h2>
            <Link to="/admin/stock" className="inline-flex items-center gap-1 text-xs font-semibold text-navy hover:text-volt-700">
              Manage <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          {kpis.lowStockItems.length === 0 ? (
            <p className="text-sm text-slate-500">All variants are above low-stock thresholds.</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {kpis.lowStockItems.slice(0, 6).map(({ product, variant }) => (
                <li key={variant.id} className="flex items-center justify-between gap-3 py-2.5">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="h-4 w-4 shrink-0 rounded-full border border-slate-300" style={{ backgroundColor: variant.colorHex }} />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-navy">{product.name}</p>
                      <p className="truncate text-xs text-slate-500">{variant.name} · {variant.sku}</p>
                    </div>
                  </div>
                  <span className="shrink-0 rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-bold text-rose-700">
                    {variant.stockQty} left
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="card p-5 lg:col-span-7">
          <h2 className="mb-4 font-display text-base font-semibold text-navy">Recent Activity</h2>
          <ul className="divide-y divide-slate-100">
            {activityLog.slice(0, 8).map((item) => (
              <li key={item.id} className="flex flex-wrap items-start justify-between gap-2 py-2.5">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-navy">{item.action}</p>
                  <p className="text-xs text-slate-500">
                    {item.actor} ({item.role})
                  </p>
                </div>
                <span className="text-[11px] text-slate-400 shrink-0">{formatDateTime(item.createdAt)}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};
