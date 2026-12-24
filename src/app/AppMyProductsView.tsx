import React, { useState } from 'react';
import { ShieldCheck, Download, Plus, FileText } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { StatusBadge } from '../components/StatusBadge';
import { downloadInvoicePDF, downloadWarrantyCertificatePDF } from '../services/pdf';
import { formatDate, formatINR } from '../utils/format';
import type { Customer } from '../types';

export const AppMyProductsView: React.FC<{ customer: Customer }> = ({ customer }) => {
  const products = useAppStore((s) => s.products);
  const allBookings = useAppStore((s) => s.bookings);
  const allWarranties = useAppStore((s) => s.warranties);
  const bookings = React.useMemo(() => allBookings.filter((b) => b.customerId === customer.id), [allBookings, customer.id]);
  const warranties = React.useMemo(() => allWarranties.filter((w) => w.customerId === customer.id), [allWarranties, customer.id]);
  const settings = useAppStore((s) => s.settings);
  const createWarranty = useAppStore((s) => s.createWarranty);
  const pushToast = useAppStore((s) => s.pushToast);

  const [showForm, setShowForm] = useState(false);
  const [productId, setProductId] = useState(products[0]?.id || '');
  const [variantName, setVariantName] = useState(products[0]?.variants[0]?.name || 'Standard');
  const [serialNumber, setSerialNumber] = useState('');
  const [purchaseDate, setPurchaseDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [invoiceNo, setInvoiceNo] = useState('');

  const selectedProduct = products.find((p) => p.id === productId);

  const submitWarranty = (e: React.FormEvent) => {
    e.preventDefault();
    if (serialNumber.trim().length < 6) {
      pushToast({ type: 'error', title: 'Serial number too short', description: 'Enter at least 6 characters.' });
      return;
    }
    const w = createWarranty({
      customerId: customer.id,
      productId,
      variantName,
      serialNumber,
      purchaseDate,
      invoiceNo,
    });
    pushToast({
      type: 'success',
      title: `Warranty ${w.id} submitted`,
      description: 'Approve it in Admin → Warranty to unlock certificate PDF.',
    });
    setSerialNumber('');
    setInvoiceNo('');
    setShowForm(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-base font-bold text-navy">My Products &amp; Warranty</h2>
        <button
          type="button"
          onClick={() => setShowForm((s) => !s)}
          className="inline-flex items-center gap-1 rounded-xl bg-volt px-3 py-1.5 text-xs font-semibold text-navy"
        >
          <Plus className="h-3.5 w-3.5" />
          {showForm ? 'Close' : 'Register'}
        </button>
      </div>

      {/* Register Warranty Form */}
      {showForm && (
        <form onSubmit={submitWarranty} className="card p-4 space-y-3 border-volt/40 bg-volt-50/40">
          <p className="text-xs font-bold text-navy">Register Product Warranty</p>
          <div>
            <label className="label">Product</label>
            <select
              value={productId}
              onChange={(e) => {
                setProductId(e.target.value);
                const firstVar = products.find((p) => p.id === e.target.value)?.variants[0];
                if (firstVar) setVariantName(firstVar.name);
              }}
              className="input py-2 text-xs"
            >
              {products.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Variant</label>
            <select value={variantName} onChange={(e) => setVariantName(e.target.value)} className="input py-2 text-xs">
              {selectedProduct?.variants.map((v) => (
                <option key={v.id} value={v.name}>{v.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Serial / Battery Number *</label>
            <input
              value={serialNumber}
              onChange={(e) => setSerialNumber(e.target.value)}
              placeholder="e.g., EVSB2600991"
              className="input py-2 text-xs font-mono uppercase"
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="label">Purchase Date *</label>
              <input type="date" value={purchaseDate} onChange={(e) => setPurchaseDate(e.target.value)} className="input py-2 text-xs" required />
            </div>
            <div>
              <label className="label">Invoice No (opt.)</label>
              <input value={invoiceNo} onChange={(e) => setInvoiceNo(e.target.value)} placeholder="EVS/26-27/..." className="input py-2 text-xs" />
            </div>
          </div>
          <button type="submit" className="btn-navy w-full py-2.5 text-xs">
            Submit Warranty Registration
          </button>
        </form>
      )}

      {/* Warranty Registrations */}
      <div className="space-y-2.5">
        <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
          Warranty Records ({warranties.length})
        </p>
        {warranties.length === 0 && (
          <div className="card p-4 text-center text-xs text-slate-500">
            No warranties registered yet. Tap <strong>Register</strong> above to submit one.
          </div>
        )}
        {warranties.map((w) => (
          <div key={w.id} className="card p-3.5 space-y-2">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-xs font-bold text-navy flex items-center gap-1.5">
                  <ShieldCheck className="h-3.5 w-3.5 text-volt-600" />
                  {w.productName}
                </p>
                <p className="text-[11px] font-mono text-slate-500">SN: {w.serialNumber}</p>
              </div>
              <StatusBadge status={w.status} />
            </div>
            <div className="text-[11px] text-slate-600">
              {w.status === 'Approved' ? (
                <span>Valid: {formatDate(w.startDate)} → <strong>{formatDate(w.expiryDate)}</strong></span>
              ) : w.status === 'Rejected' ? (
                <span className="text-rose-600">{w.rejectionReason || 'Rejected by service desk.'}</span>
              ) : (
                <span>Awaiting approval in Admin → Warranty</span>
              )}
            </div>
            {w.status === 'Approved' && (
              <button
                type="button"
                onClick={() => downloadWarrantyCertificatePDF(w, settings)}
                className="btn-outline w-full py-1.5 text-xs"
              >
                <Download className="h-3.5 w-3.5" /> Download Certificate PDF
              </button>
            )}
          </div>
        ))}
      </div>

      {/* Booked / Purchased Orders */}
      <div className="space-y-2.5 pt-2">
        <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
          My Orders ({bookings.length})
        </p>
        {bookings.map((b) => (
          <div key={b.id} className="card p-3.5 space-y-2">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-xs font-bold text-navy">{b.productName} × {b.quantity}</p>
                <p className="text-[11px] text-slate-500">{b.id} · {b.variantName}</p>
              </div>
              <StatusBadge status={b.status} />
            </div>
            <div className="flex items-center justify-between text-[11px]">
              <span className="tnum font-semibold text-navy">{formatINR(b.totalAmount)} ({b.paymentStatus})</span>
              <button
                type="button"
                onClick={() => downloadInvoicePDF(b, settings)}
                className="inline-flex items-center gap-1 font-semibold text-pulse-700"
              >
                <FileText className="h-3.5 w-3.5" /> Invoice PDF
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
