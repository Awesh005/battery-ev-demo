import React, { useState } from 'react';
import { Plus, Trash2, Save } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import type { Banner, FaqItem, Product, ShowroomInfo, Testimonial } from '../types';

type Tab = 'banners' | 'testimonials' | 'faqs' | 'showroom' | 'policies';

export const CmsAdminPage: React.FC = () => {
  const cms = useAppStore((s) => s.cms);
  const upsertBanner = useAppStore((s) => s.upsertBanner);
  const deleteBanner = useAppStore((s) => s.deleteBanner);
  const upsertTestimonial = useAppStore((s) => s.upsertTestimonial);
  const deleteTestimonial = useAppStore((s) => s.deleteTestimonial);
  const upsertFaq = useAppStore((s) => s.upsertFaq);
  const deleteFaq = useAppStore((s) => s.deleteFaq);
  const updateShowroom = useAppStore((s) => s.updateShowroom);
  const updatePolicy = useAppStore((s) => s.updatePolicy);
  const pushToast = useAppStore((s) => s.pushToast);

  const [tab, setTab] = useState<Tab>('banners');
  const [showroomDraft, setShowroomDraft] = useState<ShowroomInfo>(cms.showroom);
  const [newFaqQ, setNewFaqQ] = useState('');
  const [newFaqA, setNewFaqA] = useState('');
  const [newFaqCat, setNewFaqCat] = useState<FaqItem['category']>('Scooters');

  const handleBannerPatch = (b: Banner, patch: Partial<Banner>) => {
    upsertBanner({ ...b, ...patch });
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl font-bold text-navy">Website CMS</h1>
        <p className="text-sm text-slate-600">Edits to banners, testimonials, FAQs, showroom info, or policies update the live public website immediately.</p>
      </div>

      <div className="flex flex-wrap gap-2">
        {([
          ['banners', 'Hero Banners'],
          ['testimonials', 'Testimonials'],
          ['faqs', 'FAQs'],
          ['showroom', 'Contact & Showroom'],
          ['policies', 'Policy Pages'],
        ] as const).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`rounded-xl px-4 py-2 text-xs font-semibold ${
              tab === id ? 'bg-navy text-white' : 'bg-white border border-slate-200 text-slate-600 hover:border-navy/40'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'banners' && (
        <div className="space-y-4">
          {cms.banners.map((b) => (
            <div key={b.id} className="card p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-pulse-700">Slide #{b.order}</span>
                <div className="flex items-center gap-3">
                  <label className="inline-flex items-center gap-1.5 text-xs font-medium text-navy">
                    <input
                      type="checkbox"
                      checked={b.active}
                      onChange={(e) => handleBannerPatch(b, { active: e.target.checked })}
                      className="accent-volt"
                    />
                    Active
                  </label>
                  <button
                    type="button"
                    disabled={cms.banners.length <= 1}
                    onClick={() => deleteBanner(b.id)}
                    className="text-rose-500 hover:text-rose-700 disabled:opacity-30"
                    title="Delete banner"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
              <div className="grid gap-3 md:grid-cols-2">
                <div>
                  <label className="label">Headline</label>
                  <input
                    value={b.title}
                    onChange={(e) => handleBannerPatch(b, { title: e.target.value })}
                    className="input"
                  />
                </div>
                <div>
                  <label className="label">Subtitle</label>
                  <input
                    value={b.subtitle}
                    onChange={(e) => handleBannerPatch(b, { subtitle: e.target.value })}
                    className="input"
                  />
                </div>
                <div>
                  <label className="label">Primary CTA Label</label>
                  <input
                    value={b.ctaLabel}
                    onChange={(e) => handleBannerPatch(b, { ctaLabel: e.target.value })}
                    className="input"
                  />
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <div className="col-span-2">
                    <label className="label">Product Visual</label>
                    <select
                      value={b.productKey}
                      onChange={(e) => handleBannerPatch(b, { productKey: e.target.value as Product['illustrationKey'] })}
                      className="input"
                    >
                      <option value="sigma-volt">Sigma Volt</option>
                      <option value="sigma-sprint">Sigma Sprint</option>
                      <option value="sigma-city">Sigma City</option>
                      <option value="sigma-cargo">Sigma Cargo</option>
                      <option value="bat-48-30">Battery 48V 30Ah</option>
                      <option value="bat-60-30">Battery 60V 30Ah</option>
                      <option value="bat-60-40">Battery 60V 40Ah</option>
                      <option value="bat-72-40">Battery 72V 40Ah</option>
                    </select>
                  </div>
                  <div>
                    <label className="label">Accent</label>
                    <input
                      type="color"
                      value={b.accentHex}
                      onChange={(e) => handleBannerPatch(b, { accentHex: e.target.value })}
                      className="h-10 w-full cursor-pointer rounded-xl border border-slate-300 bg-white p-1"
                    />
                  </div>
                </div>
              </div>
            </div>
          ))}
          <button
            type="button"
            onClick={() => {
              upsertBanner({
                id: `bnr-${Date.now()}`,
                title: 'New Festive EV Offer',
                subtitle: 'Edit this headline and subtitle — it reflects live on the Home hero slider.',
                ctaLabel: 'Explore Models',
                ctaLink: '/products',
                productKey: 'sigma-sprint',
                accentHex: '#06B6D4',
                active: true,
                order: cms.banners.length + 1,
              });
              pushToast({ type: 'success', title: 'New banner added to Home slider' });
            }}
            className="btn-primary"
          >
            <Plus className="h-4 w-4" />
            Add Banner Slide
          </button>
        </div>
      )}

      {tab === 'testimonials' && (
        <div className="space-y-4">
          {cms.testimonials.map((t) => (
            <div key={t.id} className="card p-5 space-y-3">
              <div className="flex justify-between items-center">
                <p className="text-xs font-semibold text-navy">{t.name} · {t.city}</p>
                <button type="button" onClick={() => deleteTestimonial(t.id)} className="text-rose-500">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <div className="grid gap-3 md:grid-cols-3">
                <input value={t.name} onChange={(e) => upsertTestimonial({ ...t, name: e.target.value })} className="input" placeholder="Name" />
                <input value={t.role} onChange={(e) => upsertTestimonial({ ...t, role: e.target.value })} className="input" placeholder="Role" />
                <input value={t.city} onChange={(e) => upsertTestimonial({ ...t, city: e.target.value })} className="input" placeholder="City" />
              </div>
              <textarea
                rows={2}
                value={t.quote}
                onChange={(e) => upsertTestimonial({ ...t, quote: e.target.value })}
                className="input"
              />
            </div>
          ))}
          <button
            type="button"
            onClick={() => {
              const item: Testimonial = {
                id: `test-${Date.now()}`,
                name: 'New Customer',
                role: 'EV Rider',
                city: 'Pune',
                productName: 'Sigma Volt',
                rating: 5,
                quote: 'Smooth ride and clear digital warranty support.',
                active: true,
              };
              upsertTestimonial(item);
              pushToast({ type: 'success', title: 'Testimonial added' });
            }}
            className="btn-primary"
          >
            <Plus className="h-4 w-4" /> Add Testimonial
          </button>
        </div>
      )}

      {tab === 'faqs' && (
        <div className="space-y-4">
          <div className="card p-5 space-y-3">
            <h3 className="font-display text-sm font-semibold text-navy">Add New FAQ</h3>
            <div className="grid gap-3 md:grid-cols-3">
              <input value={newFaqQ} onChange={(e) => setNewFaqQ(e.target.value)} placeholder="Question" className="input md:col-span-2" />
              <select value={newFaqCat} onChange={(e) => setNewFaqCat(e.target.value as FaqItem['category'])} className="input">
                <option value="Scooters">Scooters</option>
                <option value="Batteries">Batteries</option>
                <option value="Booking & Payment">Booking &amp; Payment</option>
                <option value="Warranty & Service">Warranty &amp; Service</option>
              </select>
            </div>
            <textarea rows={2} value={newFaqA} onChange={(e) => setNewFaqA(e.target.value)} placeholder="Answer" className="input" />
            <button
              type="button"
              onClick={() => {
                if (!newFaqQ.trim() || !newFaqA.trim()) return;
                upsertFaq({
                  id: `faq-${Date.now()}`,
                  category: newFaqCat,
                  question: newFaqQ.trim(),
                  answer: newFaqA.trim(),
                  order: cms.faqs.length + 1,
                });
                setNewFaqQ('');
                setNewFaqA('');
                pushToast({ type: 'success', title: 'FAQ added to website' });
              }}
              className="btn-primary"
            >
              <Plus className="h-4 w-4" /> Add FAQ
            </button>
          </div>
          <div className="space-y-2.5">
            {cms.faqs.map((f) => (
              <div key={f.id} className="card p-4 flex items-start justify-between gap-4">
                <div>
                  <span className="text-[11px] font-semibold text-pulse-700">{f.category}</span>
                  <p className="text-sm font-semibold text-navy">{f.question}</p>
                  <p className="mt-1 text-xs text-slate-600">{f.answer}</p>
                </div>
                <button type="button" onClick={() => deleteFaq(f.id)} className="text-rose-500 shrink-0">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'showroom' && (
        <div className="card p-6 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label className="label">Showroom Name</label><input value={showroomDraft.name} onChange={(e) => setShowroomDraft({ ...showroomDraft, name: e.target.value })} className="input" /></div>
            <div><label className="label">Phone</label><input value={showroomDraft.phone} onChange={(e) => setShowroomDraft({ ...showroomDraft, phone: e.target.value })} className="input" /></div>
            <div><label className="label">WhatsApp Number (digits w/ 91)</label><input value={showroomDraft.whatsapp} onChange={(e) => setShowroomDraft({ ...showroomDraft, whatsapp: e.target.value })} className="input" /></div>
            <div><label className="label">Email</label><input value={showroomDraft.email} onChange={(e) => setShowroomDraft({ ...showroomDraft, email: e.target.value })} className="input" /></div>
            <div className="sm:col-span-2"><label className="label">Address</label><input value={showroomDraft.address} onChange={(e) => setShowroomDraft({ ...showroomDraft, address: e.target.value })} className="input" /></div>
            <div><label className="label">City</label><input value={showroomDraft.city} onChange={(e) => setShowroomDraft({ ...showroomDraft, city: e.target.value })} className="input" /></div>
            <div><label className="label">Opening Hours</label><input value={showroomDraft.hours} onChange={(e) => setShowroomDraft({ ...showroomDraft, hours: e.target.value })} className="input" /></div>
          </div>
          <button
            type="button"
            onClick={() => {
              updateShowroom(showroomDraft);
              pushToast({ type: 'success', title: 'Showroom details updated on website' });
            }}
            className="btn-primary"
          >
            <Save className="h-4 w-4" /> Save Showroom Info
          </button>
        </div>
      )}

      {tab === 'policies' && (
        <div className="space-y-5">
          {cms.policies.map((pol) => (
            <div key={pol.slug} className="card p-5 space-y-3">
              <h3 className="font-display text-base font-semibold text-navy">{pol.title} (/{pol.slug})</h3>
              {pol.sections.map((sec, idx) => (
                <div key={idx} className="space-y-1.5">
                  <input
                    value={sec.heading}
                    onChange={(e) => {
                      const nextSecs = [...pol.sections];
                      nextSecs[idx] = { ...sec, heading: e.target.value };
                      updatePolicy({ ...pol, sections: nextSecs });
                    }}
                    className="input font-semibold"
                  />
                  <textarea
                    rows={2}
                    value={sec.body}
                    onChange={(e) => {
                      const nextSecs = [...pol.sections];
                      nextSecs[idx] = { ...sec, body: e.target.value };
                      updatePolicy({ ...pol, sections: nextSecs });
                    }}
                    className="input text-xs"
                  />
                </div>
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
