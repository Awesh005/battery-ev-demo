import React, { useMemo, useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  ArrowLeft,
  CheckCircle2,
  ShieldCheck,
  MessageCircle,
  Truck,
  ArrowRight,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import {
  BATTERY_IMAGE,
  SCOOTER_GALLERY_IMAGES,
  SCOOTER_MAIN_IMAGE_MAP,
} from '../components/Illustrations';
import { Modal } from '../components/Modal';
import { SeoHead } from '../components/SeoHead';
import { EmptyState } from '../components/EmptyState';
import { cn, formatINR, whatsappUrl } from '../utils/format';
import { enquirySchema } from '../utils/validation';
import type { z } from 'zod';

type EnquiryFormData = z.infer<typeof enquirySchema>;

export const ProductDetailPage: React.FC = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const product = useAppStore((s) => s.products.find((p) => p.slug === slug));
  const showroom = useAppStore((s) => s.cms.showroom);
  const createEnquiry = useAppStore((s) => s.createEnquiry);
  const pushToast = useAppStore((s) => s.pushToast);

  const [variantIdx, setVariantIdx] = useState(0);
  const [activeImgIdx, setActiveImgIdx] = useState(0); // 0 = dynamic SVG (or first custom image)
  const [enquiryOpen, setEnquiryOpen] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<EnquiryFormData>({
    resolver: zodResolver(enquirySchema),
    defaultValues: { name: '', phone: '', email: '', city: '', message: '' },
  });

  const variant = product?.variants[variantIdx] || product?.variants[0];

  const specRows = useMemo(() => {
    if (!product) return [];
    const s = product.specs;
    const rows: Array<[string, string]> = [];
    if (s.rangeKm) rows.push(['Certified Range (Eco)', `${s.rangeKm} km per charge`]);
    if (s.topSpeedKmph) rows.push(['Top Speed', `${s.topSpeedKmph} km/h`]);
    if (s.motorPower) rows.push(['Motor Power', s.motorPower]);
    rows.push(['Battery Capacity', s.batteryCapacity]);
    if (s.chemistry) rows.push(['Cell Chemistry', s.chemistry]);
    if (s.cycleLife) rows.push(['Cycle Life', s.cycleLife]);
    rows.push(['Charging Time (0–100%)', `${s.chargingTimeHours} hours (standard socket)`]);
    if (s.bmsProtection) rows.push(['BMS Protection', s.bmsProtection]);
    if (s.brakes) rows.push(['Brakes', s.brakes]);
    if (s.wheelSize) rows.push(['Wheels / Tyres', s.wheelSize]);
    if (s.payloadKg) rows.push(['Max Payload', `${s.payloadKg} kg`]);
    if (s.dimensions) rows.push(['Dimensions', s.dimensions]);
    rows.push(['Weight', `${s.weightKg} kg`]);
    rows.push(['Warranty Period', `${product.warrantyMonths} months`]);
    rows.push(['HSN / GST Rate', `${product.hsnCode} (${product.gstRate}% GST included)`]);
    return rows;
  }, [product]);

  if (!product) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16">
        <EmptyState
          title="Product not found"
          description="This model may have been unpublished or removed in the Admin Panel."
          action={<Link to="/products" className="btn-primary">Browse All Products</Link>}
        />
      </div>
    );
  }

  const price = product.offerPrice + (variant?.priceDelta || 0);
  const mrp = product.price + (variant?.priceDelta || 0);
  const savings = Math.max(0, mrp - price);
  const inStock = (variant?.stockQty || 0) > 0;
  const galleryItems: Array<{ src: string; label: string }> = (() => {
    const custom = product.images.map((src, i) => ({ src, label: `Uploaded ${i + 1}` }));
    if (product.category === 'battery') {
      return [...custom, { src: BATTERY_IMAGE, label: 'Product View' }];
    }
    const primarySrc = SCOOTER_MAIN_IMAGE_MAP[product.illustrationKey];
    const orderedDefaults = [
      ...SCOOTER_GALLERY_IMAGES.filter((g) => g.src === primarySrc),
      ...SCOOTER_GALLERY_IMAGES.filter((g) => g.src !== primarySrc),
    ];
    return [...custom, ...orderedDefaults];
  })();
  const safeImgIdx = activeImgIdx % galleryItems.length;
  const currentGallery = galleryItems[safeImgIdx] || galleryItems[0];

  React.useEffect(() => {
    setActiveImgIdx(0);
    setVariantIdx(0);
  }, [product.id]);

  const onSubmitEnquiry = (data: EnquiryFormData) => {
    const enq = createEnquiry({
      ...data,
      productId: product.id,
      source: 'website',
    });
    pushToast({
      type: 'success',
      title: `Enquiry ${enq.id} submitted`,
      description: 'Our sales team can now view it in Admin → Enquiries.',
    });
    reset();
    setEnquiryOpen(false);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <SeoHead title={`${product.name} — EV SIGMA`} description={product.shortTagline} />

      <button
        type="button"
        onClick={() => navigate(-1)}
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-navy"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to listings
      </button>

      <div className="grid gap-10 lg:grid-cols-12">
        {/* Left: Real Photo Gallery */}
        <div className="lg:col-span-6">
          <div className="card relative overflow-hidden bg-white p-4 sm:p-6">
            <div className="relative aspect-[16/11] w-full overflow-hidden rounded-xl bg-slate-50/70">
              <img
                src={currentGallery.src}
                alt={`${product.name} — ${currentGallery.label}`}
                className="h-full w-full object-contain transition-opacity duration-200"
              />
              {galleryItems.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setActiveImgIdx((i) => (i - 1 + galleryItems.length) % galleryItems.length)
                    }
                    className="absolute left-2.5 top-1/2 -translate-y-1/2 inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-navy shadow-md ring-1 ring-slate-200 hover:bg-white"
                    aria-label="Previous image"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveImgIdx((i) => (i + 1) % galleryItems.length)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-navy shadow-md ring-1 ring-slate-200 hover:bg-white"
                    aria-label="Next image"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                  <span className="absolute bottom-2.5 right-2.5 rounded-full bg-navy/80 px-2.5 py-0.5 text-[11px] font-semibold text-white backdrop-blur-sm">
                    {safeImgIdx + 1} / {galleryItems.length} · {currentGallery.label}
                  </span>
                </>
              )}
            </div>
          </div>

          {galleryItems.length > 1 && (
            <div className="mt-3 grid grid-cols-5 gap-2.5">
              {galleryItems.map((g, i) => (
                <button
                  key={`${g.src}-${i}`}
                  type="button"
                  onClick={() => setActiveImgIdx(i)}
                  title={g.label}
                  aria-label={`View ${g.label}`}
                  className={cn(
                    'group relative aspect-[4/3] overflow-hidden rounded-xl border-2 bg-white p-1 transition-all',
                    i === safeImgIdx
                      ? 'border-navy ring-2 ring-volt/50 shadow-sm'
                      : 'border-slate-200 opacity-75 hover:opacity-100 hover:border-slate-400',
                  )}
                >
                  <img
                    src={g.src}
                    alt={g.label}
                    className="h-full w-full rounded-lg object-cover"
                  />
                </button>
              ))}
            </div>
          )}

          {/* Highlights */}
          <div className="mt-6 card p-5">
            <h3 className="font-display text-sm font-semibold text-navy">Key Highlights</h3>
            <ul className="mt-3 space-y-2">
              {product.highlights.map((h) => (
                <li key={h} className="flex items-start gap-2.5 text-sm text-slate-700">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-volt-600" />
                  <span>{h}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Right: Configurator & actions */}
        <div className="lg:col-span-6">
          <div className="card p-6 sm:p-7">
            <p className="text-xs font-semibold uppercase tracking-wide text-pulse-700">
              {product.category === 'scooter' ? 'Electric Scooter' : 'Lithium Battery Pack'}
            </p>
            <h1 className="mt-1 font-display text-3xl font-bold text-navy">{product.name}</h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">{product.description}</p>

            {/* Price block */}
            <div className="mt-6 flex flex-wrap items-baseline gap-3 rounded-2xl bg-surface p-4 border border-slate-200/70">
              <span className="tnum font-display text-3xl font-bold text-navy">{formatINR(price)}</span>
              {savings > 0 && (
                <>
                  <span className="tnum text-base text-slate-400 line-through">{formatINR(mrp)}</span>
                  <span className="rounded-full bg-volt-100 px-2.5 py-0.5 text-xs font-semibold text-volt-800">
                    Save {formatINR(savings)}
                  </span>
                </>
              )}
              <p className="w-full text-xs text-slate-500">
                Inclusive of {product.gstRate}% GST · Reserve with {formatINR(product.bookingAmount)} booking deposit (demo)
              </p>
            </div>

            {/* Variant Picker */}
            <div className="mt-6">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-700">
                  {product.category === 'scooter' ? 'Choose colour' : 'Choose connector variant'}:{' '}
                  <span className="text-navy">{variant?.name}</span>
                </span>
                <span
                  className={cn(
                    'text-xs font-semibold',
                    !inStock || !variant
                      ? 'text-rose-600'
                      : variant.stockQty <= variant.lowStockThreshold
                        ? 'text-amber-700'
                        : 'text-emerald-700',
                  )}
                >
                  {!inStock || !variant
                    ? 'Out of stock'
                    : variant.stockQty <= variant.lowStockThreshold
                      ? `Only ${variant.stockQty} left`
                      : `In stock (${variant.stockQty} units)`}
                </span>
              </div>

              <div className="mt-3 grid gap-2.5 sm:grid-cols-3">
                {product.variants.map((v, i) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setVariantIdx(i)}
                    className={cn(
                      'flex items-center gap-2.5 rounded-xl border p-3 text-left transition-all',
                      i === variantIdx
                        ? 'border-navy bg-navy-50/70 ring-1 ring-navy'
                        : 'border-slate-200 bg-white hover:border-slate-300',
                    )}
                  >
                    <span
                      className="h-6 w-6 shrink-0 rounded-full border border-slate-300 shadow-inner"
                      style={{ backgroundColor: v.colorHex }}
                    />
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-navy">{v.name}</p>
                      <p className="text-[11px] text-slate-500">
                        {v.priceDelta > 0 ? `+${formatINR(v.priceDelta)}` : 'Standard'}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
              <p className="mt-2 text-[11px] text-slate-500">SKU: {variant?.sku}</p>
            </div>

            {!inStock && (
              <div className="mt-4 flex items-center gap-2 rounded-xl bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
                <AlertCircle className="h-4 w-4 shrink-0" />
                This variant is currently out of stock. Select another variant or send an enquiry.
              </div>
            )}

            {/* Primary CTAs */}
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <Link
                to={`/book/${product.slug}?variant=${variant?.id || ''}`}
                className={cn('btn-primary py-3 text-sm', !inStock && 'pointer-events-none opacity-50')}
              >
                Book Now
                <ArrowRight className="h-4 w-4" />
              </Link>
              <button type="button" onClick={() => setEnquiryOpen(true)} className="btn-navy py-3 text-sm">
                Enquire Now
              </button>
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4 text-xs text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-volt-600" />
                {Math.round(product.warrantyMonths / 12)}-year warranty
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Truck className="h-4 w-4 text-pulse-600" />
                Est. dispatch in 3–5 days
              </span>
              <a
                href={whatsappUrl(
                  showroom.whatsapp,
                  `Hi EV SIGMA, I am interested in ${product.name} (${variant?.name}). Please share availability.`,
                )}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 font-semibold text-volt-700 hover:underline"
              >
                <MessageCircle className="h-4 w-4" />
                WhatsApp
              </a>
            </div>
          </div>

          {/* Specifications Table */}
          <div className="mt-6 card overflow-hidden">
            <div className="border-b border-slate-200 px-6 py-4">
              <h2 className="font-display text-base font-semibold text-navy">Technical Specifications</h2>
            </div>
            <dl className="divide-y divide-slate-100">
              {specRows.map(([k, v]) => (
                <div key={k} className="grid grid-cols-2 gap-4 px-6 py-3 text-sm">
                  <dt className="font-medium text-slate-500">{k}</dt>
                  <dd className="text-right font-semibold text-navy">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>

      {/* Enquiry Modal */}
      <Modal
        open={enquiryOpen}
        onClose={() => setEnquiryOpen(false)}
        title={`Enquire about ${product.name}`}
        subtitle="Demo form — submissions appear immediately in Admin → Enquiries."
      >
        <form id="product-enquiry-form" onSubmit={handleSubmit(onSubmitEnquiry)} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="enq-name">Full name</label>
              <input id="enq-name" {...register('name')} className="input" placeholder="e.g., Aarav Sharma" />
              {errors.name && <p className="mt-1 text-xs text-rose-600">{errors.name.message}</p>}
            </div>
            <div>
              <label className="label" htmlFor="enq-phone">Mobile number</label>
              <input id="enq-phone" {...register('phone')} className="input" placeholder="10-digit mobile" />
              {errors.phone && <p className="mt-1 text-xs text-rose-600">{errors.phone.message}</p>}
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="enq-email">Email (optional)</label>
              <input id="enq-email" {...register('email')} className="input" placeholder="name@example.com" />
              {errors.email && <p className="mt-1 text-xs text-rose-600">{errors.email.message}</p>}
            </div>
            <div>
              <label className="label" htmlFor="enq-city">City</label>
              <input id="enq-city" {...register('city')} className="input" placeholder="e.g., Pune" />
              {errors.city && <p className="mt-1 text-xs text-rose-600">{errors.city.message}</p>}
            </div>
          </div>
          <div>
            <label className="label" htmlFor="enq-msg">Your requirement</label>
            <textarea
              id="enq-msg"
              rows={3}
              {...register('message')}
              className="input"
              placeholder="Ask about test rides, fleet pricing, charger options, or compatibility..."
            />
            {errors.message && <p className="mt-1 text-xs text-rose-600">{errors.message.message}</p>}
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setEnquiryOpen(false)} className="btn-outline">
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              Submit Enquiry
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
