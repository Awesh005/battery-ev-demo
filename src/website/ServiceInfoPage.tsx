import React from 'react';
import { Link } from 'react-router-dom';
import { Wrench, Clock, PhoneCall, CheckCircle2, Smartphone } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { SeoHead } from '../components/SeoHead';

export const ServiceInfoPage: React.FC = () => {
  const showroom = useAppStore((s) => s.cms.showroom);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <SeoHead title="Service & Maintenance — EV SIGMA" description="Scheduled EV servicing, battery diagnostics, and tracked help desk support." />

      <div className="mb-8">
        <h1 className="font-display text-3xl font-bold text-navy">Service &amp; Help Desk</h1>
        <p className="mt-1 max-w-2xl text-sm text-slate-600">
          Electric drivetrains need fewer visits than petrol scooters. Track periodic checks, diagnostics, and warranty repairs with live status timelines in the Customer App.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {[
          { icon: Wrench, title: 'Periodic Inspection', body: 'Recommended every 3,000 km or 6 months: brake pads, wheel bearings, tyre pressure, and bolt torque check.' },
          { icon: Clock, title: 'Battery Health Check', body: 'Annual cell-balance readout, connector cleaning, and Smart BMS firmware inspection included under care plan.' },
          { icon: PhoneCall, title: 'Priority Fleet SLA', body: 'Commercial Sigma Cargo customers receive priority bay scheduling and swap-pack diagnostics.' },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.title} className="card p-6">
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-navy-50 text-volt-600">
                <Icon className="h-5 w-5" />
              </span>
              <h2 className="mt-4 font-display text-base font-semibold text-navy">{card.title}</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{card.body}</p>
            </div>
          );
        })}
      </div>

      <div className="mt-8 card p-6 sm:p-8 flex flex-col justify-between gap-6 md:flex-row md:items-center">
        <div>
          <h2 className="font-display text-xl font-bold text-navy">Need service right now?</h2>
          <p className="mt-1 text-sm text-slate-600">
            Raise a ticket with photos inside the Customer App and watch the technician timeline update live from Admin.
          </p>
          <p className="mt-3 flex items-center gap-2 text-xs font-medium text-slate-700">
            <CheckCircle2 className="h-4 w-4 text-volt-600" />
            Help Desk: {showroom.phone} · {showroom.hours}
          </p>
        </div>
        <div className="flex flex-wrap gap-3 shrink-0">
          <Link to="/app" className="btn-primary">
            <Smartphone className="h-4 w-4" />
            Raise Ticket in App
          </Link>
          <Link to="/contact" className="btn-outline">Contact Hub</Link>
        </div>
      </div>
    </div>
  );
};
