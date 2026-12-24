import React from 'react';
import { ArrowRight, Bell, ShieldCheck, Wrench, ShoppingBag } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { ProductIllustration } from '../components/Illustrations';
import { StatusBadge } from '../components/StatusBadge';
import { formatINR } from '../utils/format';
import type { Customer } from '../types';
import type { AppTab } from './CustomerAppShell';

interface AppHomeViewProps {
  customer: Customer;
  onNavigateTab: (tab: AppTab) => void;
  onOpenProduct: (slug: string) => void;
  onOpenNotifications: () => void;
}

export const AppHomeView: React.FC<AppHomeViewProps> = ({
  customer,
  onNavigateTab,
  onOpenProduct,
  onOpenNotifications,
}) => {
  const allProducts = useAppStore((s) => s.products);
  const allBanners = useAppStore((s) => s.cms.banners);
  const allBookings = useAppStore((s) => s.bookings);
  const allWarranties = useAppStore((s) => s.warranties);
  const allServices = useAppStore((s) => s.serviceRequests);
  const allNotifications = useAppStore((s) => s.notifications);

  const products = React.useMemo(() => allProducts.filter((p) => p.published), [allProducts]);
  const banner = React.useMemo(() => allBanners.find((b) => b.active), [allBanners]);
  const bookings = React.useMemo(() => allBookings.filter((b) => b.customerId === customer.id), [allBookings, customer.id]);
  const warranties = React.useMemo(() => allWarranties.filter((w) => w.customerId === customer.id), [allWarranties, customer.id]);
  const services = React.useMemo(() => allServices.filter((sr) => sr.customerId === customer.id), [allServices, customer.id]);
  const unread = React.useMemo(
    () => allNotifications.filter((n) => n.customerId === customer.id && !n.read).length,
    [allNotifications, customer.id],
  );

  const latestBooking = bookings[0];

  return (
    <div className="space-y-4">
      {/* Live CMS Hero Card */}
      <div className="relative overflow-hidden rounded-2xl bg-navy p-4 text-white shadow-card">
        <div
          className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full opacity-30 blur-2xl"
          style={{ backgroundColor: banner?.accentHex || '#22C55E' }}
        />
        <p className="text-[10px] font-semibold uppercase tracking-wide text-volt">Featured</p>
        <h2 className="mt-1 font-display text-base font-bold leading-snug">
          {banner?.title || 'Ride electric with EV SIGMA'}
        </h2>
        <p className="mt-1 text-[11px] leading-relaxed text-slate-300 line-clamp-2">
          {banner?.subtitle || 'Explore electric scooters and lithium batteries.'}
        </p>
        <button
          type="button"
          onClick={() => onNavigateTab('products')}
          className="mt-3 inline-flex items-center gap-1 rounded-xl bg-volt px-3.5 py-1.5 text-xs font-semibold text-navy"
        >
          Browse Models <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-3 gap-2.5">
        <button
          type="button"
          onClick={() => onNavigateTab('products')}
          className="card p-3 text-center hover:border-navy/30"
        >
          <ShoppingBag className="mx-auto h-5 w-5 text-navy" />
          <p className="mt-1 text-[11px] font-semibold text-navy">Book EV</p>
        </button>
        <button
          type="button"
          onClick={() => onNavigateTab('myproducts')}
          className="card p-3 text-center hover:border-navy/30"
        >
          <ShieldCheck className="mx-auto h-5 w-5 text-volt-600" />
          <p className="mt-1 text-[11px] font-semibold text-navy">Warranty</p>
        </button>
        <button
          type="button"
          onClick={() => onNavigateTab('service')}
          className="card p-3 text-center hover:border-navy/30"
        >
          <Wrench className="mx-auto h-5 w-5 text-pulse-600" />
          <p className="mt-1 text-[11px] font-semibold text-navy">Service</p>
        </button>
      </div>

      {/* Unread notification strip */}
      {unread > 0 && (
        <button
          type="button"
          onClick={onOpenNotifications}
          className="flex w-full items-center justify-between rounded-xl border border-volt/40 bg-volt-50 px-3.5 py-2.5 text-left"
        >
          <span className="inline-flex items-center gap-2 text-xs font-semibold text-navy">
            <Bell className="h-4 w-4 text-volt-700" />
            {unread} new update{unread > 1 ? 's' : ''} from EV SIGMA
          </span>
          <span className="text-[11px] font-semibold text-volt-800">View →</span>
        </button>
      )}

      {/* Account Snapshot */}
      <div className="grid grid-cols-3 gap-2 text-center">
        <div className="rounded-xl bg-white border border-slate-200 py-2.5 px-2">
          <p className="tnum font-display text-lg font-bold text-navy">{bookings.length}</p>
          <p className="text-[10px] text-slate-500">Orders</p>
        </div>
        <div className="rounded-xl bg-white border border-slate-200 py-2.5 px-2">
          <p className="tnum font-display text-lg font-bold text-volt-700">{warranties.length}</p>
          <p className="text-[10px] text-slate-500">Warranties</p>
        </div>
        <div className="rounded-xl bg-white border border-slate-200 py-2.5 px-2">
          <p className="tnum font-display text-lg font-bold text-pulse-700">{services.length}</p>
          <p className="text-[10px] text-slate-500">Tickets</p>
        </div>
      </div>

      {/* Latest Booking Card */}
      {latestBooking && (
        <div className="card p-3.5">
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-semibold text-slate-500">Latest Order</p>
            <StatusBadge status={latestBooking.status} />
          </div>
          <p className="mt-1 font-display text-sm font-bold text-navy">{latestBooking.productName}</p>
          <p className="text-[11px] text-slate-500">{latestBooking.id} · {latestBooking.variantName}</p>
          <div className="mt-2 flex items-center justify-between text-xs">
            <span className="tnum font-semibold text-navy">{formatINR(latestBooking.totalAmount)}</span>
            <button
              type="button"
              onClick={() => onNavigateTab('myproducts')}
              className="font-semibold text-pulse-700"
            >
              Details →
            </button>
          </div>
        </div>
      )}

      {/* Popular Models */}
      <div>
        <div className="mb-2 flex items-center justify-between">
          <h3 className="font-display text-sm font-bold text-navy">Popular Models</h3>
          <button type="button" onClick={() => onNavigateTab('products')} className="text-xs font-semibold text-volt-700">
            See all
          </button>
        </div>
        <div className="grid grid-cols-2 gap-2.5">
          {products.slice(0, 4).map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => onOpenProduct(p.slug)}
              className="card p-2.5 text-left hover:border-navy/30"
            >
              <div className="aspect-[16/11] rounded-lg bg-slate-50 p-1">
                <ProductIllustration
                  illustrationKey={p.illustrationKey}
                  accentHex={p.variants[0]?.colorHex || '#22C55E'}
                  customImageUrl={p.images[0]}
                />
              </div>
              <p className="mt-2 truncate text-xs font-semibold text-navy">{p.name}</p>
              <p className="tnum text-xs font-bold text-volt-700">{formatINR(p.offerPrice)}</p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
