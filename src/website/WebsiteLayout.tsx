import React, { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { Menu, X, Phone, Mail, MapPin, MessageCircle, Smartphone } from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';
import { useAppStore } from '../store/useAppStore';
import { cn, whatsappUrl } from '../utils/format';

const NAV_LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/scooters', label: 'Scooters' },
  { to: '/batteries', label: 'Batteries' },
  { to: '/warranty', label: 'Warranty' },
  { to: '/service', label: 'Service' },
  { to: '/faq', label: 'FAQ' },
  { to: '/contact', label: 'Contact' },
];

export const WebsiteLayout: React.FC = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const settings = useAppStore((s) => s.settings);
  const showroom = useAppStore((s) => s.cms.showroom);

  return (
    <div className="flex min-h-screen flex-col bg-surface text-ink">
      {/* Subtle mobile demo notice bar */}
      <div className="bg-amber-50 px-3 py-1 text-center text-[11px] font-medium text-amber-900 border-b border-amber-200/70 sm:hidden">
        Demo mode · Sample data · No real payments
      </div>

      {/* Sticky Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link to="/" className="shrink-0" onClick={() => setMenuOpen(false)}>
            <BrandLogo logoUrl={settings.logoUrl} />
          </Link>

          <nav className="hidden items-center gap-1 lg:flex" aria-label="Main navigation">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  cn(
                    'rounded-lg px-3 py-2 text-sm font-medium transition-colors whitespace-nowrap',
                    isActive
                      ? 'bg-navy-50 text-navy font-semibold'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-navy',
                  )
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="hidden items-center gap-2.5 lg:flex">
            <Link to="/app" className="btn-ghost text-navy">
              <Smartphone className="h-4 w-4 text-pulse" />
              App Preview
            </Link>
            <Link to="/products" className="btn-primary">
              Book Now
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-navy lg:hidden"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {/* Mobile drawer */}
        {menuOpen && (
          <div className="border-t border-slate-200 bg-white px-4 pb-5 pt-3 lg:hidden">
            <nav className="flex flex-col gap-1">
              {NAV_LINKS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setMenuOpen(false)}
                  className={({ isActive }) =>
                    cn(
                      'rounded-xl px-3.5 py-2.5 text-sm font-medium',
                      isActive ? 'bg-navy-50 text-navy font-semibold' : 'text-slate-700 hover:bg-slate-50',
                    )
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>
            <div className="mt-4 grid grid-cols-2 gap-2.5">
              <Link to="/app" onClick={() => setMenuOpen(false)} className="btn-outline w-full">
                App Preview
              </Link>
              <Link to="/products" onClick={() => setMenuOpen(false)} className="btn-primary w-full">
                Book Now
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="mt-16 bg-navy text-slate-300 pb-20 sm:pb-16">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-4 lg:px-8">
          <div className="space-y-4">
            <BrandLogo variant="light" logoUrl={settings.logoUrl} />
            <p className="text-sm leading-relaxed text-slate-300/90">
              {settings.legalName}. Practical electric scooters and high-cycle lithium battery packs designed for everyday Indian roads and commercial fleets.
            </p>
            <p className="text-xs text-slate-400">
              GSTIN: {settings.gstin} (Sample)
            </p>
          </div>

          <div>
            <h4 className="mb-3 font-display text-sm font-semibold text-white">Products &amp; Platform</h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/scooters" className="hover:text-volt transition-colors">Electric Scooters</Link></li>
              <li><Link to="/batteries" className="hover:text-volt transition-colors">Lithium Batteries</Link></li>
              <li><Link to="/products" className="hover:text-volt transition-colors">All Models</Link></li>
              <li><Link to="/app" className="hover:text-volt transition-colors">Customer App Preview</Link></li>
              <li><Link to="/admin" className="hover:text-volt transition-colors">Admin Panel Demo</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="mb-3 font-display text-sm font-semibold text-white">Support &amp; Policies</h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/warranty" className="hover:text-volt transition-colors">Warranty Information</Link></li>
              <li><Link to="/service" className="hover:text-volt transition-colors">Service &amp; Maintenance</Link></li>
              <li><Link to="/faq" className="hover:text-volt transition-colors">Frequently Asked Questions</Link></li>
              <li><Link to="/privacy" className="hover:text-volt transition-colors">Privacy Policy</Link></li>
              <li><Link to="/terms" className="hover:text-volt transition-colors">Terms &amp; Conditions</Link></li>
              <li><Link to="/refund" className="hover:text-volt transition-colors">Refund &amp; Cancellation</Link></li>
            </ul>
          </div>

          <div className="space-y-3 text-sm">
            <h4 className="font-display text-sm font-semibold text-white">Showroom Contact</h4>
            <p className="flex items-start gap-2 text-slate-300">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-volt" />
              <span>{showroom.address}, {showroom.city}, {showroom.state} - {showroom.pincode}</span>
            </p>
            <p className="flex items-center gap-2">
              <Phone className="h-4 w-4 shrink-0 text-volt" />
              <a href={`tel:${showroom.phone.replace(/\s/g, '')}`} className="hover:text-white">{showroom.phone}</a>
            </p>
            <p className="flex items-center gap-2">
              <Mail className="h-4 w-4 shrink-0 text-volt" />
              <a href={`mailto:${showroom.email}`} className="hover:text-white break-all">{showroom.email}</a>
            </p>
            <a
              href={whatsappUrl(showroom.whatsapp, 'Hello EV SIGMA, I would like to know more about your electric scooters and batteries.')}
              target="_blank"
              rel="noreferrer"
              className="mt-2 inline-flex items-center gap-2 rounded-xl bg-volt/15 px-3.5 py-2 text-xs font-semibold text-volt ring-1 ring-volt/30 transition-colors hover:bg-volt/25"
            >
              <MessageCircle className="h-4 w-4" />
              Chat on WhatsApp (Demo)
            </a>
          </div>
        </div>

        <div className="border-t border-white/10">
          <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-5 text-xs text-slate-400 sm:flex-row sm:px-6 lg:px-8">
            <p>© {new Date().getFullYear()} {settings.legalName}. Interactive demo with fictional sample data.</p>
            <p>Developed by <span className="font-semibold text-slate-200">{settings.developerName}</span></p>
          </div>
        </div>
      </footer>
    </div>
  );
};
