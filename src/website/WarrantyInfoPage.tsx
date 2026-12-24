import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, CheckCircle2, XCircle, FileCheck2, Smartphone } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';

export const WarrantyInfoPage: React.FC = () => (
  <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
    <SeoHead title="Warranty Information — EV SIGMA" description="Coverage terms, exclusions, and digital warranty registration steps for EV SIGMA scooters and lithium batteries." />

    <div className="rounded-3xl bg-navy p-8 text-white sm:p-10">
      <ShieldCheck className="h-10 w-10 text-volt" />
      <h1 className="mt-4 font-display text-3xl font-bold">Warranty Coverage &amp; Digital Certificates</h1>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
        Every EV SIGMA scooter and standalone lithium battery pack carries serial-linked coverage between 24 and 36 months. Register inside the Customer App to receive a downloadable PDF certificate.
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link to="/app" className="btn-primary">
          <Smartphone className="h-4 w-4" />
          Register Warranty in App
        </Link>
        <Link to="/contact" className="inline-flex items-center rounded-xl border border-white/25 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/10">
          Contact Support
        </Link>
      </div>
    </div>

    <div className="mt-8 grid gap-6 md:grid-cols-2">
      <div className="card p-6">
        <h2 className="flex items-center gap-2 font-display text-lg font-semibold text-navy">
          <CheckCircle2 className="h-5 w-5 text-volt-600" />
          What is covered
        </h2>
        <ul className="mt-4 space-y-2.5 text-sm text-slate-700">
          <li>• Manufacturing defects in battery cells, BMS, motor, and controller</li>
          <li>• Capacity retention below 70% within the stated warranty period</li>
          <li>• Structural frame welds and original wiring harness defects</li>
          <li>• Charger hardware failure under standard 6A household supply</li>
        </ul>
      </div>

      <div className="card p-6">
        <h2 className="flex items-center gap-2 font-display text-lg font-semibold text-navy">
          <XCircle className="h-5 w-5 text-rose-500" />
          Standard exclusions
        </h2>
        <ul className="mt-4 space-y-2.5 text-sm text-slate-700">
          <li>• Physical crash damage, dents, or unauthorized enclosure opening</li>
          <li>• Submersion in deep water beyond IP65/IP67 rating limits</li>
          <li>• Use of unapproved third-party fast chargers or mismatched controllers</li>
          <li>• Normal wear items: tyres, brake pads, mirrors, and seat upholstery</li>
        </ul>
      </div>
    </div>

    <div className="mt-8 card p-6 sm:p-8">
      <h2 className="flex items-center gap-2 font-display text-lg font-semibold text-navy">
        <FileCheck2 className="h-5 w-5 text-pulse-600" />
        3-step registration process
      </h2>
      <div className="mt-5 grid gap-5 sm:grid-cols-3">
        {[
          { step: '1', title: 'Sign in to /app', body: 'Use your mobile number and demo OTP 123456 to access My Products.' },
          { step: '2', title: 'Submit serial number', body: 'Enter the scooter/battery serial number and purchase date from your invoice.' },
          { step: '3', title: 'Download PDF certificate', body: 'Once Admin approves the registration, download your official PDF certificate.' },
        ].map((item) => (
          <div key={item.step} className="rounded-2xl bg-surface p-4 border border-slate-200/70">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-navy text-xs font-bold text-volt">
              {item.step}
            </span>
            <h3 className="mt-3 font-display text-sm font-semibold text-navy">{item.title}</h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">{item.body}</p>
          </div>
        ))}
      </div>
    </div>
  </div>
);
