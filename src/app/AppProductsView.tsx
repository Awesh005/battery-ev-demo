import React, { useState } from 'react';
import { ArrowLeft, CheckCircle2, XCircle } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import {
  BATTERY_IMAGE,
  ProductIllustration,
  SCOOTER_GALLERY_IMAGES,
  SCOOTER_MAIN_IMAGE_MAP,
} from '../components/Illustrations';
import { cn, formatINR } from '../utils/format';
import type { Customer, ProductCategory } from '../types';

interface AppProductsViewProps {
  customer: Customer;
  selectedSlug: string | null;
  onSelectSlug: (slug: string | null) => void;
  onBooked: () => void;
}

export const AppProductsView: React.FC<AppProductsViewProps> = ({
  customer,
  selectedSlug,
  onSelectSlug,
  onBooked,
}) => {
  const allProducts = useAppStore((s) => s.products);
  const products = React.useMemo(() => allProducts.filter((p) => p.published), [allProducts]);
  const createBooking = useAppStore((s) => s.createBooking);
  const pushToast = useAppStore((s) => s.pushToast);

  const [cat, setCat] = useState<'all' | ProductCategory>('all');
  const [variantIdx, setVariantIdx] = useState(0);
  const [galleryIdx, setGalleryIdx] = useState(0);
  const [payOption, setPayOption] = useState<'advance' | 'full'>('advance');
  const [bookingStep, setBookingStep] = useState<'detail' | 'pay'>('detail');
  const [payError, setPayError] = useState('');

  const selected = products.find((p) => p.slug === selectedSlug);

  if (selected) {
    const variant = selected.variants[variantIdx] || selected.variants[0];
    const price = selected.offerPrice + (variant?.priceDelta || 0);
    const payable = payOption === 'full' ? price : Math.min(price, selected.bookingAmount);
    const appGallery =
      selected.category === 'battery'
        ? [...selected.images.map((src) => ({ src, label: 'Photo' })), { src: BATTERY_IMAGE, label: 'Battery' }]
        : [
            ...selected.images.map((src) => ({ src, label: 'Photo' })),
            ...SCOOTER_GALLERY_IMAGES.filter((g) => g.src === SCOOTER_MAIN_IMAGE_MAP[selected.illustrationKey]),
            ...SCOOTER_GALLERY_IMAGES.filter((g) => g.src !== SCOOTER_MAIN_IMAGE_MAP[selected.illustrationKey]),
          ];
    const safeGalIdx = galleryIdx % appGallery.length;
    const activeGal = appGallery[safeGalIdx] || appGallery[0];

    const completeDemoBooking = (outcome: 'success' | 'fail') => {
      if (outcome === 'fail') {
        setPayError('Demo payment failed. No booking created.');
        return;
      }
      const res = createBooking({
        customerName: customer.name,
        customerPhone: customer.phone,
        customerEmail: customer.email,
        deliveryAddress: customer.address || 'Customer App Address',
        deliveryCity: customer.city,
        deliveryState: customer.state,
        deliveryPincode: customer.pincode,
        productId: selected.id,
        variantId: variant.id,
        quantity: 1,
        bookingOption: payOption,
        paymentMode: 'UPI (Demo)',
        source: 'app',
      });
      pushToast({
        type: 'success',
        title: `Booked ${res.booking.id}`,
        description: 'Synced instantly to Admin Panel!',
      });
      setBookingStep('detail');
      setPayError('');
      onSelectSlug(null);
      onBooked();
    };

    return (
      <div className="space-y-4">
        <button
          type="button"
          onClick={() => {
            if (bookingStep === 'pay') {
              setBookingStep('detail');
              setPayError('');
            } else {
              onSelectSlug(null);
            }
          }}
          className="inline-flex items-center gap-1 text-xs font-semibold text-navy"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back
        </button>

        <div className="card p-3 bg-white">
          <div className="aspect-[16/10] bg-slate-50 rounded-xl p-1 overflow-hidden">
            <img
              src={activeGal.src}
              alt={`${selected.name} — ${activeGal.label}`}
              className="h-full w-full object-contain"
            />
          </div>
          {appGallery.length > 1 && (
            <div className="mt-2 grid grid-cols-5 gap-1.5">
              {appGallery.map((g, i) => (
                <button
                  key={`${g.src}-${i}`}
                  type="button"
                  onClick={() => setGalleryIdx(i)}
                  className={cn(
                    'aspect-[4/3] overflow-hidden rounded-lg border-2 p-0.5 bg-white',
                    i === safeGalIdx ? 'border-navy' : 'border-slate-200 opacity-70',
                  )}
                >
                  <img src={g.src} alt={g.label} className="h-full w-full rounded object-cover" />
                </button>
              ))}
            </div>
          )}
          <div className="mt-3">
            <h2 className="font-display text-lg font-bold text-navy">{selected.name}</h2>
            <p className="text-xs text-slate-600">{selected.shortTagline}</p>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="tnum font-display text-xl font-bold text-navy">{formatINR(price)}</span>
              <span className="text-[11px] text-slate-500">Incl. {selected.gstRate}% GST</span>
            </div>
          </div>
        </div>

        {bookingStep === 'detail' ? (
          <>
            <div className="card p-3.5 space-y-2.5">
              <p className="text-xs font-semibold text-navy">Variant: {variant?.name}</p>
              <div className="flex flex-wrap gap-2">
                {selected.variants.map((v, i) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setVariantIdx(i)}
                    className={cn(
                      'flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold',
                      i === variantIdx ? 'border-navy bg-navy-50 text-navy' : 'border-slate-200 text-slate-600',
                    )}
                  >
                    <span className="h-3 w-3 rounded-full border border-slate-300" style={{ backgroundColor: v.colorHex }} />
                    {v.name} ({v.stockQty})
                  </button>
                ))}
              </div>
            </div>

            <div className="card p-3.5 space-y-2 text-xs">
              <div className="flex justify-between"><span className="text-slate-500">Battery</span><span className="font-semibold text-navy">{selected.specs.batteryCapacity}</span></div>
              {selected.specs.rangeKm && <div className="flex justify-between"><span className="text-slate-500">Range</span><span className="font-semibold text-navy">{selected.specs.rangeKm} km</span></div>}
              {selected.specs.topSpeedKmph && <div className="flex justify-between"><span className="text-slate-500">Top Speed</span><span className="font-semibold text-navy">{selected.specs.topSpeedKmph} km/h</span></div>}
              <div className="flex justify-between"><span className="text-slate-500">Charge Time</span><span className="font-semibold text-navy">{selected.specs.chargingTimeHours} hrs</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Warranty</span><span className="font-semibold text-navy">{selected.warrantyMonths} months</span></div>
            </div>

            <button
              type="button"
              disabled={!variant || variant.stockQty <= 0}
              onClick={() => setBookingStep('pay')}
              className="btn-primary w-full py-3"
            >
              {variant && variant.stockQty > 0 ? 'Continue to Book (Demo)' : 'Out of Stock'}
            </button>
          </>
        ) : (
          <div className="card p-4 space-y-3">
            <p className="font-display text-sm font-bold text-navy">Simulated App Checkout</p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setPayOption('advance')}
                className={cn(
                  'rounded-xl border p-2.5 text-left text-xs',
                  payOption === 'advance' ? 'border-navy bg-navy-50 font-semibold' : 'border-slate-200',
                )}
              >
                <p>Token Deposit</p>
                <p className="tnum font-bold text-volt-700">{formatINR(Math.min(price, selected.bookingAmount))}</p>
              </button>
              <button
                type="button"
                onClick={() => setPayOption('full')}
                className={cn(
                  'rounded-xl border p-2.5 text-left text-xs',
                  payOption === 'full' ? 'border-navy bg-navy-50 font-semibold' : 'border-slate-200',
                )}
              >
                <p>Full Amount</p>
                <p className="tnum font-bold text-navy">{formatINR(price)}</p>
              </button>
            </div>
            <p className="text-[11px] text-amber-800 bg-amber-50 border border-amber-200 rounded-lg p-2">
              Demo mode payment — no real bank or card data required.
            </p>
            {payError && <p className="text-xs font-medium text-rose-600">{payError}</p>}
            <button type="button" onClick={() => completeDemoBooking('success')} className="btn-primary w-full py-2.5 text-xs">
              <CheckCircle2 className="h-4 w-4" /> Simulate Success ({formatINR(payable)})
            </button>
            <button type="button" onClick={() => completeDemoBooking('fail')} className="btn-outline w-full py-2 text-xs text-rose-700 border-rose-200">
              <XCircle className="h-4 w-4" /> Simulate Failure
            </button>
          </div>
        )}
      </div>
    );
  }

  const list = products.filter((p) => cat === 'all' || p.category === cat);

  return (
    <div className="space-y-3">
      <div className="flex gap-1.5">
        {(['all', 'scooter', 'battery'] as const).map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCat(c)}
            className={cn(
              'rounded-full px-3.5 py-1.5 text-xs font-semibold',
              cat === c ? 'bg-navy text-white' : 'bg-white border border-slate-200 text-slate-600',
            )}
          >
            {c === 'all' ? 'All' : c === 'scooter' ? 'Scooters' : 'Batteries'}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {list.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => {
              setVariantIdx(0);
              setGalleryIdx(0);
              setBookingStep('detail');
              onSelectSlug(p.slug);
            }}
            className="card flex w-full items-center gap-3 p-3 text-left hover:border-navy/30"
          >
            <div className="h-20 w-24 shrink-0 rounded-xl bg-slate-50 p-1">
              <ProductIllustration
                illustrationKey={p.illustrationKey}
                accentHex={p.variants[0]?.colorHex || '#22C55E'}
                customImageUrl={p.images[0]}
              />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[10px] font-semibold uppercase text-pulse-700">{p.category}</p>
              <p className="truncate font-display text-sm font-bold text-navy">{p.name}</p>
              <p className="truncate text-[11px] text-slate-500">{p.specs.batteryCapacity}</p>
              <p className="tnum mt-1 text-sm font-bold text-volt-700">{formatINR(p.offerPrice)}</p>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};
