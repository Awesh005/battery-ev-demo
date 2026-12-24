import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { SeoHead } from '../components/SeoHead';
import { cn } from '../utils/format';

const CATEGORIES = ['All', 'Scooters', 'Batteries', 'Booking & Payment', 'Warranty & Service'] as const;

export const FaqPage: React.FC = () => {
  const faqs = useAppStore((s) => s.cms.faqs);
  const [cat, setCat] = useState<(typeof CATEGORIES)[number]>('All');
  const [openId, setOpenId] = useState<string | null>(faqs[0]?.id || null);

  const visible = faqs
    .filter((f) => cat === 'All' || f.category === cat)
    .sort((a, b) => a.order - b.order);

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <SeoHead title="FAQ — EV SIGMA" description="Answers about EV SIGMA electric scooters, lithium battery packs, bookings, warranty, and service." />

      <h1 className="font-display text-3xl font-bold text-navy">Frequently Asked Questions</h1>
      <p className="mt-1 text-sm text-slate-600">Updated live from Admin → CMS → FAQs.</p>

      <div className="mt-6 flex flex-wrap gap-2">
        {CATEGORIES.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCat(c)}
            className={cn(
              'rounded-full px-4 py-1.5 text-xs font-semibold transition-colors',
              cat === c ? 'bg-navy text-white' : 'bg-white text-slate-600 border border-slate-200 hover:border-navy/40',
            )}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="mt-6 space-y-3">
        {visible.map((f) => {
          const isOpen = openId === f.id;
          return (
            <div key={f.id} className="card overflow-hidden">
              <button
                type="button"
                onClick={() => setOpenId(isOpen ? null : f.id)}
                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
              >
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-wide text-pulse-700">{f.category}</span>
                  <h3 className="mt-0.5 font-display text-sm font-semibold text-navy sm:text-base">{f.question}</h3>
                </div>
                <ChevronDown
                  className={cn('h-5 w-5 shrink-0 text-slate-400 transition-transform', isOpen && 'rotate-180 text-navy')}
                />
              </button>
              {isOpen && (
                <div className="border-t border-slate-100 bg-slate-50/50 px-5 py-4 text-sm leading-relaxed text-slate-700">
                  {f.answer}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
