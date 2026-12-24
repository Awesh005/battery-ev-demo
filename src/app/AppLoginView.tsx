import React, { useState } from 'react';
import { ArrowRight, Smartphone, ShieldCheck } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { BrandLogo } from '../components/BrandLogo';
import { simulatedAuthService } from '../services/api';

export const AppLoginView: React.FC = () => {
  const customers = useAppStore((s) => s.customers);
  const settings = useAppStore((s) => s.settings);
  const pushToast = useAppStore((s) => s.pushToast);

  const [phone, setPhone] = useState(customers[0]?.phone || '9876543210');
  const [name, setName] = useState('');
  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [otp, setOtp] = useState('123456');
  const [error, setError] = useState('');

  const handleSendOtp = (e: React.FormEvent) => {
    e.preventDefault();
    const digits = phone.replace(/\D/g, '');
    if (digits.length !== 10) {
      setError('Enter a valid 10-digit mobile number.');
      return;
    }
    setError('');
    setStep('otp');
    pushToast({ type: 'info', title: 'Demo OTP sent', description: 'Use OTP 123456 (simulated SMS).' });
  };

  const handleVerify = (e: React.FormEvent) => {
    e.preventDefault();
    const res = simulatedAuthService.verifyOtp(phone, otp, name);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    pushToast({ type: 'success', title: `Welcome, ${res.customer.name}` });
  };

  return (
    <div className="flex flex-1 flex-col justify-between bg-surface p-6 overflow-y-auto no-scrollbar pb-16 md:pb-6">
      <div>
        <div className="mt-6">
          <BrandLogo logoUrl={settings.logoUrl} />
        </div>
        <h1 className="mt-7 font-display text-2xl font-bold text-navy">
          {step === 'phone' ? 'Sign in with mobile OTP' : 'Enter demo OTP'}
        </h1>
        <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
          Track bookings, register warranties, download certificates, and raise service requests.
        </p>

        <div className="mt-4 flex items-center gap-2 rounded-xl border border-volt/40 bg-volt-50 p-3 text-xs text-navy">
          <ShieldCheck className="h-4 w-4 shrink-0 text-volt-700" />
          <span>Demo mode OTP: <strong className="font-mono text-sm">123456</strong> (simulated SMS)</span>
        </div>

        {step === 'phone' ? (
          <form onSubmit={handleSendOtp} className="mt-5 space-y-3.5">
            <div>
              <label className="label">10-digit mobile number</label>
              <div className="flex items-center gap-2">
                <span className="rounded-xl border border-slate-300 bg-slate-100 px-3 py-2.5 text-sm font-semibold text-slate-700">+91</span>
                <input
                  type="tel"
                  maxLength={10}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                  className="input flex-1"
                  placeholder="9876543210"
                />
              </div>
            </div>
            <div>
              <label className="label">Your name (only if new rider)</label>
              <input value={name} onChange={(e) => setName(e.target.value)} className="input" placeholder="Optional for existing numbers" />
            </div>
            {error && <p className="text-xs font-medium text-rose-600">{error}</p>}
            <button type="submit" className="btn-primary w-full py-3">
              Send OTP (Demo)
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerify} className="mt-5 space-y-3.5">
            <p className="text-xs text-slate-600">OTP sent to <strong>+91 {phone}</strong> (simulated)</p>
            <div>
              <label className="label">6-digit OTP</label>
              <input
                type="text"
                maxLength={6}
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                className="input text-center font-mono text-lg tracking-[0.4em]"
              />
            </div>
            {error && <p className="text-xs font-medium text-rose-600">{error}</p>}
            <button type="submit" className="btn-primary w-full py-3">Verify &amp; Continue</button>
            <button type="button" onClick={() => setStep('phone')} className="btn-ghost w-full text-xs">
              Change mobile number
            </button>
          </form>
        )}

        {/* Quick pickers for existing sample customers */}
        <div className="mt-6 border-t border-slate-200 pt-4">
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-slate-500">Quick demo riders</p>
          <div className="space-y-1.5">
            {customers.slice(0, 3).map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => {
                  simulatedAuthService.verifyOtp(c.phone, '123456');
                  pushToast({ type: 'success', title: `Signed in as ${c.name}` });
                }}
                className="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-white px-3 py-2 text-left text-xs hover:border-navy/40"
              >
                <span className="font-semibold text-navy">{c.name}</span>
                <span className="font-mono text-slate-500">{c.phone}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <p className="mt-6 flex items-center justify-center gap-1.5 text-[11px] text-slate-400">
        <Smartphone className="h-3.5 w-3.5" />
        EV SIGMA Web App Preview (Demo)
      </p>
    </div>
  );
};
