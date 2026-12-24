import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { MapPin, Phone, Mail, Clock, MessageCircle, CheckCircle2, Send } from 'lucide-react';
import type { z } from 'zod';
import { useAppStore } from '../store/useAppStore';
import { SeoHead } from '../components/SeoHead';
import { enquirySchema } from '../utils/validation';
import { whatsappUrl } from '../utils/format';

type FormValues = z.infer<typeof enquirySchema>;

export const ContactPage: React.FC = () => {
  const showroom = useAppStore((s) => s.cms.showroom);
  const allProducts = useAppStore((s) => s.products);
  const products = React.useMemo(() => allProducts.filter((p) => p.published), [allProducts]);
  const createEnquiry = useAppStore((s) => s.createEnquiry);
  const pushToast = useAppStore((s) => s.pushToast);
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(enquirySchema),
    defaultValues: { name: '', phone: '', email: '', city: '', productId: '', message: '' },
  });

  const onSubmit = (data: FormValues) => {
    const enq = createEnquiry({
      ...data,
      productId: data.productId || undefined,
      source: 'website',
    });
    setSubmittedId(enq.id);
    pushToast({
      type: 'success',
      title: `Enquiry ${enq.id} received`,
      description: 'Now visible inside Admin → Enquiries.',
    });
    reset();
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <SeoHead
        title="Contact & Showroom — EV SIGMA"
        description="Send an enquiry, book a test ride, or contact the EV SIGMA showroom on WhatsApp."
      />

      <div className="mb-8 max-w-2xl">
        <h1 className="font-display text-3xl font-bold text-navy">Contact &amp; Enquiries</h1>
        <p className="mt-1 text-sm text-slate-600">
          Questions about models, battery compatibility, or fleet bulk pricing? Messages sent here appear immediately in the Admin Panel.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Form */}
        <div className="lg:col-span-7">
          <div className="card p-6 sm:p-7">
            {submittedId && (
              <div className="mb-5 flex items-start gap-3 rounded-xl border border-volt/40 bg-volt-50 p-4 text-sm text-navy">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-volt-700" />
                <div>
                  <p className="font-semibold">Enquiry submitted ({submittedId})</p>
                  <p className="text-xs text-slate-700">Open the Admin Panel → Enquiries to assign staff, add notes, or update its status.</p>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="label" htmlFor="ct-name">Full name *</label>
                  <input id="ct-name" {...register('name')} className="input" placeholder="e.g., Priya Patel" />
                  {errors.name && <p className="mt-1 text-xs text-rose-600">{errors.name.message}</p>}
                </div>
                <div>
                  <label className="label" htmlFor="ct-phone">Mobile number *</label>
                  <input id="ct-phone" {...register('phone')} className="input" placeholder="10-digit mobile" />
                  {errors.phone && <p className="mt-1 text-xs text-rose-600">{errors.phone.message}</p>}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="label" htmlFor="ct-email">Email (optional)</label>
                  <input id="ct-email" {...register('email')} className="input" placeholder="you@example.com" />
                  {errors.email && <p className="mt-1 text-xs text-rose-600">{errors.email.message}</p>}
                </div>
                <div>
                  <label className="label" htmlFor="ct-city">City *</label>
                  <input id="ct-city" {...register('city')} className="input" placeholder="e.g., Pune" />
                  {errors.city && <p className="mt-1 text-xs text-rose-600">{errors.city.message}</p>}
                </div>
              </div>

              <div>
                <label className="label" htmlFor="ct-prod">Model of interest (optional)</label>
                <select id="ct-prod" {...register('productId')} className="input">
                  <option value="">General enquiry</option>
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.category === 'scooter' ? 'Scooter' : 'Battery'})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="label" htmlFor="ct-msg">Message *</label>
                <textarea
                  id="ct-msg"
                  rows={4}
                  {...register('message')}
                  className="input"
                  placeholder="Tell us about test ride dates, fleet quantity, or battery voltage requirements..."
                />
                {errors.message && <p className="mt-1 text-xs text-rose-600">{errors.message.message}</p>}
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button type="submit" className="btn-primary">
                  <Send className="h-4 w-4" />
                  Send Enquiry
                </button>
                <a
                  href={whatsappUrl(showroom.whatsapp, 'Hi EV SIGMA, I would like to speak with the sales team.')}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-outline text-volt-700 border-volt/50 hover:bg-volt-50"
                >
                  <MessageCircle className="h-4 w-4" />
                  WhatsApp Click-to-Chat
                </a>
              </div>
            </form>
          </div>
        </div>

        {/* Showroom Details + Map Placeholder */}
        <div className="space-y-6 lg:col-span-5">
          <div className="card p-6 space-y-4">
            <h2 className="font-display text-lg font-semibold text-navy">{showroom.name}</h2>
            <div className="space-y-3 text-sm text-slate-700">
              <p className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-volt-600" />
                <span>{showroom.address}, {showroom.city}, {showroom.state} - {showroom.pincode}</span>
              </p>
              <p className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-volt-600" />
                <span>{showroom.phone}</span>
              </p>
              <p className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-volt-600" />
                <span>{showroom.email}</span>
              </p>
              <p className="flex items-center gap-2.5">
                <Clock className="h-4 w-4 shrink-0 text-volt-600" />
                <span>{showroom.hours}</span>
              </p>
            </div>
          </div>

          {/* Crisp vector map placeholder */}
          <div className="card overflow-hidden">
            <svg viewBox="0 0 420 220" className="w-full h-52 bg-slate-100" role="img" aria-label="Showroom location map placeholder">
              <rect width="420" height="220" fill="#EEF2F9" />
              <path d="M0 60 L420 42 M0 140 L420 165 M110 0 L145 220 M290 0 L260 220" stroke="#CBD5E1" strokeWidth="14" />
              <path d="M0 60 L420 42 M0 140 L420 165 M110 0 L145 220 M290 0 L260 220" stroke="#FFFFFF" strokeWidth="8" />
              <rect x="165" y="75" width="75" height="50" rx="8" fill="#DCFCE7" stroke="#86EFAC" />
              <circle cx="205" cy="100" r="14" fill="#22C55E" fillOpacity="0.25" />
              <path d="M205 74 C194 74, 186 82, 186 93 C186 107, 205 123, 205 123 C205 123, 224 107, 224 93 C224 82, 216 74, 205 74 Z" fill="#0B1B3A" />
              <circle cx="205" cy="93" r="6" fill="#22C55E" />
              <rect x="14" y="176" width="250" height="28" rx="8" fill="#FFFFFF" fillOpacity="0.94" stroke="#CBD5E1" />
              <text x="26" y="194" fill="#0B1B3A" fontSize="10.5" fontWeight="600" fontFamily="Inter, sans-serif">
                {showroom.mapLabel.slice(0, 42)}
              </text>
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
};
