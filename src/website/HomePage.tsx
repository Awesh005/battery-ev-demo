import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  Zap,
  Wrench,
  FileCheck2,
  Star,
  Smartphone,
  CheckCircle2,
} from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { ProductIllustration } from '../components/Illustrations';
import { ProductCard } from './ProductCard';
import { SeoHead } from '../components/SeoHead';

export const HomePage: React.FC = () => {
  const products = useAppStore((s) => s.products);
  const allBanners = useAppStore((s) => s.cms.banners);
  const allTestimonials = useAppStore((s) => s.cms.testimonials);
  const settings = useAppStore((s) => s.settings);

  const banners = React.useMemo(
    () => allBanners.filter((b) => b.active).sort((a, b) => a.order - b.order),
    [allBanners],
  );
  const testimonials = React.useMemo(
    () => allTestimonials.filter((t) => t.active),
    [allTestimonials],
  );

  const [slideIdx, setSlideIdx] = useState(0);
  const [paused, setPaused] = useState(false);

  const safeIdx = banners.length ? slideIdx % banners.length : 0;
  const activeBanner = banners[safeIdx];

  useEffect(() => {
    if (paused || banners.length <= 1) return;
    const id = setInterval(() => {
      setSlideIdx((i) => (i + 1) % banners.length);
    }, 5500);
    return () => clearInterval(id);
  }, [paused, banners.length]);

  const publishedScooters = products.filter((p) => p.published && p.category === 'scooter').slice(0, 4);
  const publishedBatteries = products.filter((p) => p.published && p.category === 'battery').slice(0, 4);

  return (
    <div>
      <SeoHead title={settings.seoTitle} description={settings.seoDescription} />

      {/* 1. Hero Banner Slider */}
      {activeBanner && (
        <section
          className="relative overflow-hidden bg-navy text-white"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
        >
          {/* Subtle radial accent */}
          <div
            className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full opacity-25 blur-3xl transition-colors duration-500"
            style={{ backgroundColor: activeBanner.accentHex }}
          />
          <div className="pointer-events-none absolute -bottom-32 -left-16 h-80 w-80 rounded-full bg-pulse/20 blur-3xl" />

          <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 py-12 sm:px-6 md:py-16 lg:grid-cols-12 lg:gap-10 lg:px-8 lg:py-20">
            <div className="relative z-10 lg:col-span-6">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeBanner.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.25 }}
                >
                  <h1 className="font-display text-3xl font-bold leading-tight tracking-tight text-white sm:text-4xl lg:text-5xl">
                    {activeBanner.title}
                  </h1>
                  <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
                    {activeBanner.subtitle}
                  </p>
                  <div className="mt-7 flex flex-wrap items-center gap-3">
                    <Link to={activeBanner.ctaLink} className="btn-primary px-6 py-3">
                      {activeBanner.ctaLabel}
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                    {activeBanner.secondaryCtaLabel && activeBanner.secondaryCtaLink && (
                      <Link
                        to={activeBanner.secondaryCtaLink}
                        className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/20"
                      >
                        {activeBanner.secondaryCtaLabel}
                      </Link>
                    )}
                  </div>
                </motion.div>
              </AnimatePresence>

              {/* Slider controls */}
              {banners.length > 1 && (
                <div className="mt-8 flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setSlideIdx((i) => (i - 1 + banners.length) % banners.length)}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-white/5 text-white hover:bg-white/15"
                    aria-label="Previous banner"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <div className="flex items-center gap-1.5">
                    {banners.map((b, i) => (
                      <button
                        key={b.id}
                        type="button"
                        onClick={() => setSlideIdx(i)}
                        aria-label={`Show banner ${i + 1}`}
                        className={`h-2 rounded-full transition-all ${
                          i === safeIdx ? 'w-7 bg-volt' : 'w-2 bg-white/30 hover:bg-white/50'
                        }`}
                      />
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => setSlideIdx((i) => (i + 1) % banners.length)}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-white/5 text-white hover:bg-white/15"
                    aria-label="Next banner"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>

            <div className="relative z-10 lg:col-span-6">
              <div className="relative mx-auto max-w-lg rounded-3xl border border-white/10 bg-white/95 p-5 shadow-elevated">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeBanner.id}
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    transition={{ duration: 0.28 }}
                    className="aspect-[16/10]"
                  >
                    <ProductIllustration
                      illustrationKey={activeBanner.productKey}
                      accentHex={activeBanner.accentHex}
                      alt={activeBanner.title}
                    />
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 2. Company intro + grounded metrics */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-12 md:items-center lg:px-8">
          <div className="md:col-span-6">
            <h2 className="font-display text-2xl font-bold text-navy sm:text-3xl">
              Scooters and lithium batteries backed by one platform.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
              {settings.legalName} supplies commuter scooters, cargo scooters, and drop-in LFP battery packs with serialized tracking, GST invoicing, digital warranty approval, and service ticket timelines.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 md:col-span-6">
            {[
              { value: `${products.filter((p) => p.category === 'scooter' && p.published).length}`, label: 'Scooter models' },
              { value: `${products.filter((p) => p.category === 'battery' && p.published).length}`, label: 'Battery packs' },
              { value: '2,000+', label: 'LFP charge cycles' },
              { value: '3 Years', label: 'Warranty up to' },
            ].map((stat) => (
              <div key={stat.label} className="rounded-2xl bg-surface p-4 text-center border border-slate-200/70">
                <p className="tnum font-display text-xl font-bold text-navy sm:text-2xl">{stat.value}</p>
                <p className="mt-1 text-xs text-slate-600">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Featured Scooters */}
      <section className="mx-auto max-w-7xl px-4 pt-14 sm:px-6 lg:px-8">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-navy sm:text-3xl">Electric Scooters</h2>
            <p className="mt-1 text-sm text-slate-600">Select a colour swatch to preview variants and live availability.</p>
          </div>
          <Link to="/scooters" className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy hover:text-volt-700">
            View all scooters <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {publishedScooters.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* 4. Featured Lithium Batteries */}
      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-navy sm:text-3xl">Lithium Battery Packs</h2>
            <p className="mt-1 text-sm text-slate-600">48V, 60V, and 72V LiFePO4 modules built with Smart BMS protection.</p>
          </div>
          <Link to="/batteries" className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy hover:text-volt-700">
            View all batteries <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {publishedBatteries.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* 5. Why choose EV SIGMA */}
      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-white p-6 shadow-soft border border-slate-200/80 sm:p-10">
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl font-bold text-navy sm:text-3xl">Why riders and fleets choose EV SIGMA</h2>
            <p className="mt-2 text-sm text-slate-600">Clear specifications, serviceable engineering, and digital ownership records from booking day onwards.</p>
          </div>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: Zap,
                title: 'Smart BMS Safety',
                body: 'Every pack includes cell balancing, thermal cut-off, and over-current protection tested for high Indian summer temperatures.',
              },
              {
                icon: FileCheck2,
                title: 'Digital Warranty PDF',
                body: 'Register your serial number once and download a verified warranty certificate directly inside the customer app.',
              },
              {
                icon: Wrench,
                title: 'Tracked Service Desk',
                body: 'Raise service tickets with photos and follow real-time technician assignment and resolution updates.',
              },
              {
                icon: ShieldCheck,
                title: 'Transparent GST Billing',
                body: 'Reserve with a token deposit or pay in full. Instant receipt and GST tax invoice downloads for every order.',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="space-y-2.5">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-navy-50 text-navy">
                    <Icon className="h-5 w-5 text-volt-600" />
                  </span>
                  <h3 className="font-display text-base font-semibold text-navy">{item.title}</h3>
                  <p className="text-sm leading-relaxed text-slate-600">{item.body}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. Customer App Preview Banner */}
      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-3xl bg-gradient-to-br from-navy via-navy-800 to-navy-700 text-white shadow-elevated">
          <div className="grid items-center gap-8 p-7 sm:p-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <h2 className="font-display text-2xl font-bold sm:text-3xl">Manage your scooter, warranty, and service in one app.</h2>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
                Preview the EV SIGMA mobile customer experience right in your browser. Sign in with demo OTP <span className="font-semibold text-volt">123456</span> to test live status notifications synced with the Admin Panel.
              </p>
              <ul className="mt-5 grid gap-2 text-sm text-slate-200 sm:grid-cols-2">
                {[
                  'Register warranty by serial number',
                  'Download approved certificate PDF',
                  'Raise photo-backed service tickets',
                  'Receive live dispatch notifications',
                ].map((pt) => (
                  <li key={pt} className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-volt" />
                    {pt}
                  </li>
                ))}
              </ul>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  to="/app"
                  className="inline-flex items-center gap-2.5 rounded-xl bg-white px-5 py-2.5 text-left text-navy shadow-sm transition-transform hover:-translate-y-0.5"
                >
                  <Smartphone className="h-5 w-5 text-volt-600" />
                  <span className="leading-tight">
                    <span className="block text-[10px] font-medium text-slate-500">PREVIEW ON</span>
                    <span className="block text-sm font-bold">Google Play (Web App)</span>
                  </span>
                </Link>
                <Link
                  to="/app"
                  className="inline-flex items-center gap-2.5 rounded-xl border border-white/25 bg-white/10 px-5 py-2.5 text-left text-white transition-colors hover:bg-white/20"
                >
                  <Smartphone className="h-5 w-5 text-pulse-300" />
                  <span className="leading-tight">
                    <span className="block text-[10px] font-medium text-slate-300">PREVIEW ON</span>
                    <span className="block text-sm font-bold">App Store (Web App)</span>
                  </span>
                </Link>
              </div>
            </div>

            <div className="flex justify-center lg:col-span-5">
              <div className="w-64 rounded-[2.2rem] border-4 border-slate-700 bg-surface p-3.5 text-ink shadow-2xl">
                <div className="mx-auto mb-3 h-1.5 w-16 rounded-full bg-slate-300" />
                <div className="rounded-2xl bg-navy p-4 text-white">
                  <p className="text-[11px] text-slate-300">Active Vehicle</p>
                  <p className="mt-0.5 font-display text-base font-bold">Sigma Volt</p>
                  <p className="mt-2 inline-flex rounded-full bg-volt/20 px-2.5 py-0.5 text-[10px] font-semibold text-volt-300">
                    Warranty Approved · 36M
                  </p>
                </div>
                <div className="mt-3 space-y-2">
                  <div className="rounded-xl bg-white p-3 shadow-sm border border-slate-200">
                    <p className="text-[11px] font-semibold text-navy">Order Status</p>
                    <p className="text-[10px] text-slate-500">Live updates synced from Admin</p>
                  </div>
                  <div className="rounded-xl bg-white p-3 shadow-sm border border-slate-200">
                    <p className="text-[11px] font-semibold text-navy">Service Desk</p>
                    <p className="text-[10px] text-slate-500">Raise ticket · Track timeline</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. Testimonials */}
      {testimonials.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8">
          <div className="mb-7">
            <h2 className="font-display text-2xl font-bold text-navy sm:text-3xl">Rider &amp; Fleet Feedback</h2>
            <p className="mt-1 text-sm text-slate-600">Sample testimonials configured from Admin CMS.</p>
          </div>
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
            {testimonials.map((t) => (
              <blockquote key={t.id} className="card flex flex-col justify-between p-5">
                <div>
                  <div className="mb-3 flex items-center gap-0.5 text-amber-400">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`h-4 w-4 ${i < t.rating ? 'fill-amber-400' : 'text-slate-200'}`}
                      />
                    ))}
                  </div>
                  <p className="text-sm leading-relaxed text-slate-700">“{t.quote}”</p>
                </div>
                <footer className="mt-4 border-t border-slate-100 pt-3">
                  <p className="text-sm font-semibold text-navy">{t.name}</p>
                  <p className="text-xs text-slate-500">{t.role}, {t.city} · {t.productName}</p>
                </footer>
              </blockquote>
            ))}
          </div>
        </section>
      )}

      {/* 8. CTA strip */}
      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-5 rounded-3xl border border-volt/30 bg-volt-50 p-7 sm:flex-row sm:items-center sm:p-10">
          <div>
            <h2 className="font-display text-xl font-bold text-navy sm:text-2xl">Need help picking a scooter or battery pack?</h2>
            <p className="mt-1 text-sm text-slate-700">Talk to our showroom team or request a bulk fleet quote — enquiries appear instantly in the Admin Panel.</p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link to="/contact" className="btn-outline">Send Enquiry</Link>
            <Link to="/products" className="btn-navy">Book Online</Link>
          </div>
        </div>
      </section>
    </div>
  );
};
