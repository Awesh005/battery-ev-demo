import React, { useMemo, useState } from 'react';
import { Download, Plus, FileText } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { StatusBadge } from '../components/StatusBadge';
import { Modal } from '../components/Modal';
import { downloadInvoicePDF, downloadReceiptPDF } from '../services/pdf';
import { formatDateTime, formatINR } from '../utils/format';
import type { PaymentMode } from '../types';

export const PaymentsAdminPage: React.FC = () => {
  const payments = useAppStore((s) => s.payments);
  const bookings = useAppStore((s) => s.bookings);
  const settings = useAppStore((s) => s.settings);
  const recordPayment = useAppStore((s) => s.recordPayment);
  const pushToast = useAppStore((s) => s.pushToast);

  const [typeFilter, setTypeFilter] = useState<'All' | 'Advance' | 'Balance' | 'Full' | 'Refund'>('All');
  const [modalOpen, setModalOpen] = useState(false);

  const pendingBookings = bookings.filter((b) => b.balanceAmount > 0 && b.status !== 'Cancelled');
  const [bookingId, setBookingId] = useState(pendingBookings[0]?.id || '');
  const [amount, setAmount] = useState(pendingBookings[0]?.balanceAmount || 0);
  const [mode, setMode] = useState<PaymentMode>('UPI (Demo)');
  const [payType, setPayType] = useState<'Advance' | 'Balance' | 'Full' | 'Refund'>('Balance');
  const [notes, setNotes] = useState('');

  const summary = useMemo(() => {
    const received = payments.filter((p) => p.status === 'Success' && p.type !== 'Refund').reduce((s, p) => s + p.amount, 0);
    const refunds = payments.filter((p) => p.type === 'Refund').reduce((s, p) => s + p.amount, 0);
    const advance = payments.filter((p) => p.type === 'Advance' && p.status === 'Success').reduce((s, p) => s + p.amount, 0);
    const pending = pendingBookings.reduce((s, b) => s + b.balanceAmount, 0);
    return { received, refunds, advance, pending };
  }, [payments, pendingBookings]);

  const visible = payments.filter((p) => typeFilter === 'All' || p.type === typeFilter);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookingId || amount <= 0) return;
    const p = recordPayment({ bookingId, amount, mode, type: payType, notes });
    if (p) {
      pushToast({ type: 'success', title: `Receipt ${p.receiptNo} saved` });
      setModalOpen(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-navy">Payments &amp; Invoices</h1>
          <p className="text-sm text-slate-600">Simulated payment ledger (Demo mode). Download receipt or GST invoice PDFs anytime.</p>
        </div>
        <button
          type="button"
          onClick={() => {
            if (pendingBookings[0]) {
              setBookingId(pendingBookings[0].id);
              setAmount(pendingBookings[0].balanceAmount);
            }
            setModalOpen(true);
          }}
          className="btn-primary"
          disabled={!bookings.length}
        >
          <Plus className="h-4 w-4" />
          Record Payment
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Total received', val: formatINR(summary.received), tone: 'text-volt-700' },
          { label: 'Advance collected', val: formatINR(summary.advance), tone: 'text-navy' },
          { label: 'Pending balances', val: formatINR(summary.pending), tone: 'text-amber-700' },
          { label: 'Refunds (demo)', val: formatINR(summary.refunds), tone: 'text-rose-700' },
        ].map((c) => (
          <div key={c.label} className="card p-5">
            <p className="text-xs font-semibold text-slate-500">{c.label}</p>
            <p className={`tnum mt-1 font-display text-2xl font-bold ${c.tone}`}>{c.val}</p>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-1.5">
        {(['All', 'Full', 'Advance', 'Balance', 'Refund'] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTypeFilter(t)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold ${
              typeFilter === t ? 'bg-navy text-white' : 'bg-white border border-slate-200 text-slate-600'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto thin-scroll">
          <table className="w-full min-w-[840px] divide-y divide-slate-200">
            <thead className="bg-slate-50">
              <tr>
                <th className="table-th">Receipt / Date</th>
                <th className="table-th">Booking / Customer</th>
                <th className="table-th">Type</th>
                <th className="table-th">Mode / Ref</th>
                <th className="table-th">Amount</th>
                <th className="table-th">Status</th>
                <th className="table-th text-right">PDFs</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {visible.map((p) => {
                const bk = bookings.find((b) => b.id === p.bookingId);
                return (
                  <tr key={p.id} className="hover:bg-slate-50/70">
                    <td className="table-td">
                      <p className="font-semibold text-navy">{p.receiptNo}</p>
                      <p className="text-[11px] text-slate-500">{formatDateTime(p.createdAt)}</p>
                    </td>
                    <td className="table-td">
                      <p className="font-medium text-navy">{p.customerName}</p>
                      <p className="text-xs text-slate-500">{p.bookingId}</p>
                    </td>
                    <td className="table-td font-medium">{p.type}</td>
                    <td className="table-td">
                      <p className="text-xs text-navy">{p.mode}</p>
                      <p className="text-[11px] font-mono text-slate-400">{p.referenceNo}</p>
                    </td>
                    <td className="table-td tnum font-bold text-navy">{formatINR(p.amount)}</td>
                    <td className="table-td"><StatusBadge status={p.status} /></td>
                    <td className="table-td text-right">
                      <div className="inline-flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => downloadReceiptPDF(p, bk, settings)}
                          className="btn-outline px-2.5 py-1 text-xs"
                        >
                          <Download className="h-3.5 w-3.5" />
                          Receipt
                        </button>
                        {bk && (
                          <button
                            type="button"
                            onClick={() => downloadInvoicePDF(bk, settings)}
                            className="btn-ghost px-2 py-1 text-xs"
                            title="GST Invoice PDF"
                          >
                            <FileText className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Record Demo Payment / Refund">
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="label">Booking</label>
            <select
              value={bookingId}
              onChange={(e) => {
                setBookingId(e.target.value);
                const bk = bookings.find((b) => b.id === e.target.value);
                if (bk) setAmount(bk.balanceAmount > 0 ? bk.balanceAmount : bk.paidAmount);
              }}
              className="input"
              required
            >
              {bookings.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.id} — {b.customerName} (Balance: {formatINR(b.balanceAmount)})
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Entry Type</label>
              <select value={payType} onChange={(e) => setPayType(e.target.value as typeof payType)} className="input">
                <option value="Balance">Balance</option>
                <option value="Advance">Advance</option>
                <option value="Full">Full</option>
                <option value="Refund">Refund</option>
              </select>
            </div>
            <div>
              <label className="label">Amount (₹)</label>
              <input type="number" min={1} value={amount} onChange={(e) => setAmount(Number(e.target.value))} className="input" required />
            </div>
          </div>
          <div>
            <label className="label">Mode</label>
            <select value={mode} onChange={(e) => setMode(e.target.value as PaymentMode)} className="input">
              <option value="UPI (Demo)">UPI (Demo)</option>
              <option value="Card (Demo)">Card (Demo)</option>
              <option value="Net Banking (Demo)">Net Banking (Demo)</option>
              <option value="Cash (Showroom)">Cash (Showroom)</option>
              <option value="Bank Transfer">Bank Transfer</option>
            </select>
          </div>
          <div>
            <label className="label">Notes</label>
            <input value={notes} onChange={(e) => setNotes(e.target.value)} className="input" placeholder="Optional reference note" />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-outline">Cancel</button>
            <button type="submit" className="btn-primary">Save Entry</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
