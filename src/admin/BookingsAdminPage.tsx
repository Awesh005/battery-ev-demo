import React, { useMemo, useState } from 'react';
import { Search, Download, FileText, CreditCard, CalendarClock, XCircle } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { StatusBadge } from '../components/StatusBadge';
import { Modal } from '../components/Modal';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { downloadBookingSlipPDF, downloadInvoicePDF } from '../services/pdf';
import { exportToCSV } from '../services/export';
import { formatDate, formatDateTime, formatINR } from '../utils/format';
import type { Booking, BookingStatus, PaymentMode } from '../types';

const STATUSES: BookingStatus[] = ['Pending', 'Confirmed', 'Packed', 'Dispatched', 'Delivered', 'Cancelled'];

export const BookingsAdminPage: React.FC = () => {
  const bookings = useAppStore((s) => s.bookings);
  const settings = useAppStore((s) => s.settings);
  const updateBookingStatus = useAppStore((s) => s.updateBookingStatus);
  const rescheduleBooking = useAppStore((s) => s.rescheduleBooking);
  const recordPayment = useAppStore((s) => s.recordPayment);
  const pushToast = useAppStore((s) => s.pushToast);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | BookingStatus>('All');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [cancelTarget, setCancelTarget] = useState<Booking | null>(null);

  // Modal controls for selected booking
  const [nextStatus, setNextStatus] = useState<BookingStatus>('Confirmed');
  const [statusNote, setStatusNote] = useState('');
  const [serialNo, setSerialNo] = useState('');
  const [payAmount, setPayAmount] = useState<number>(0);
  const [payMode, setPayMode] = useState<PaymentMode>('UPI (Demo)');
  const [newDeliveryDate, setNewDeliveryDate] = useState('');

  const selected = bookings.find((b) => b.id === selectedId);

  const openDetail = (b: Booking) => {
    setSelectedId(b.id);
    setNextStatus(b.status);
    setStatusNote('');
    setSerialNo(b.serialNumber || '');
    setPayAmount(b.balanceAmount);
    setNewDeliveryDate(b.expectedDeliveryDate.slice(0, 10));
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return bookings.filter((b) => {
      if (statusFilter !== 'All' && b.status !== statusFilter) return false;
      if (
        q &&
        !b.id.toLowerCase().includes(q) &&
        !b.customerName.toLowerCase().includes(q) &&
        !b.customerPhone.includes(q) &&
        !b.productName.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [bookings, search, statusFilter]);

  const handleStatusSave = () => {
    if (!selected) return;
    updateBookingStatus(selected.id, nextStatus, statusNote || undefined, serialNo.trim() || undefined);
    pushToast({
      type: 'success',
      title: `${selected.id} updated to ${nextStatus}`,
      description: 'Notification sent to Customer App.',
    });
    setStatusNote('');
  };

  const handleRecordPayment = () => {
    if (!selected || payAmount <= 0) return;
    const p = recordPayment({
      bookingId: selected.id,
      amount: payAmount,
      mode: payMode,
      type: payAmount >= selected.balanceAmount ? 'Balance' : 'Advance',
      notes: 'Recorded via Admin Bookings drawer',
    });
    if (p) {
      pushToast({ type: 'success', title: `Receipt ${p.receiptNo} recorded`, description: formatINR(p.amount) });
      setPayAmount(Math.max(0, selected.balanceAmount - payAmount));
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-navy">Orders &amp; Bookings</h1>
          <p className="text-sm text-slate-600">{filtered.length} records. Status updates push live notifications to the Customer App.</p>
        </div>
        <button
          type="button"
          onClick={() => {
            exportToCSV(
              'ev_sigma_bookings',
              filtered.map((b) => ({
                BookingID: b.id,
                Invoice: b.invoiceNo,
                Date: formatDate(b.createdAt),
                Customer: b.customerName,
                Phone: b.customerPhone,
                Product: `${b.productName} (${b.variantName})`,
                Qty: b.quantity,
                Total: b.totalAmount,
                Paid: b.paidAmount,
                Balance: b.balanceAmount,
                PaymentStatus: b.paymentStatus,
                Status: b.status,
                Source: b.source,
              })),
            );
            pushToast({ type: 'success', title: 'Bookings CSV exported' });
          }}
          className="btn-outline"
        >
          <Download className="h-4 w-4" />
          Export CSV
        </button>
      </div>

      <div className="card p-4 flex flex-wrap gap-3 items-center justify-between">
        <div className="relative flex-1 min-w-[220px] max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search ID, customer, phone, model..." className="input pl-9" />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {(['All', ...STATUSES] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                statusFilter === st ? 'bg-navy text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto thin-scroll">
          <table className="w-full min-w-[920px] divide-y divide-slate-200">
            <thead className="bg-slate-50">
              <tr>
                <th className="table-th">Booking / Date</th>
                <th className="table-th">Customer</th>
                <th className="table-th">Product &amp; Variant</th>
                <th className="table-th">Total / Paid</th>
                <th className="table-th">Payment</th>
                <th className="table-th">Order Status</th>
                <th className="table-th text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {filtered.map((b) => (
                <tr key={b.id} className="hover:bg-slate-50/70">
                  <td className="table-td">
                    <p className="font-semibold text-navy">{b.id}</p>
                    <p className="text-[11px] text-slate-500">{formatDate(b.createdAt)} · {b.source}</p>
                  </td>
                  <td className="table-td">
                    <p className="font-medium text-navy">{b.customerName}</p>
                    <p className="text-xs text-slate-500">{b.customerPhone}</p>
                  </td>
                  <td className="table-td">
                    <p className="font-medium text-navy">{b.productName} × {b.quantity}</p>
                    <p className="text-xs text-slate-500 inline-flex items-center gap-1.5">
                      <span className="h-2.5 w-2.5 rounded-full border border-slate-300" style={{ backgroundColor: b.variantColorHex }} />
                      {b.variantName}
                    </p>
                  </td>
                  <td className="table-td tnum">
                    <p className="font-semibold text-navy">{formatINR(b.totalAmount)}</p>
                    <p className="text-xs text-slate-500">Paid {formatINR(b.paidAmount)}</p>
                  </td>
                  <td className="table-td">
                    <StatusBadge status={b.paymentStatus} />
                  </td>
                  <td className="table-td">
                    <StatusBadge status={b.status} />
                  </td>
                  <td className="table-td text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => downloadInvoicePDF(b, settings)}
                        className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-navy"
                        title="Download GST Invoice PDF"
                      >
                        <FileText className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => openDetail(b)}
                        className="btn-outline px-3 py-1.5 text-xs"
                      >
                        Manage
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Booking Management Modal */}
      <Modal
        open={Boolean(selected)}
        onClose={() => setSelectedId(null)}
        title={selected ? `Manage ${selected.id}` : ''}
        subtitle={selected ? `${selected.customerName} · ${selected.productName} (${selected.variantName})` : ''}
        size="xl"
      >
        {selected && (
          <div className="space-y-6">
            {/* Quick summary + PDFs */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-surface p-4 border border-slate-200/70">
              <div className="flex flex-wrap gap-6 text-sm">
                <div>
                  <p className="text-xs text-slate-500">Total (incl. {selected.gstRate}% GST)</p>
                  <p className="tnum font-bold text-navy">{formatINR(selected.totalAmount)}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Paid</p>
                  <p className="tnum font-bold text-volt-700">{formatINR(selected.paidAmount)}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Balance Due</p>
                  <p className="tnum font-bold text-amber-700">{formatINR(selected.balanceAmount)}</p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={() => downloadBookingSlipPDF(selected, settings)} className="btn-outline py-1.5 px-3 text-xs">
                  Booking Slip PDF
                </button>
                <button type="button" onClick={() => downloadInvoicePDF(selected, settings)} className="btn-navy py-1.5 px-3 text-xs">
                  GST Invoice PDF
                </button>
              </div>
            </div>

            {/* Update Status & Serial */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <label className="label">Order / Delivery Status</label>
                <select value={nextStatus} onChange={(e) => setNextStatus(e.target.value as BookingStatus)} className="input">
                  {STATUSES.filter((s) => s !== 'Cancelled').map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">Serial / Battery No</label>
                <input value={serialNo} onChange={(e) => setSerialNo(e.target.value)} className="input" placeholder="e.g., EVSS260012" />
              </div>
              <div>
                <label className="label">Remark (shown in app notification)</label>
                <input value={statusNote} onChange={(e) => setStatusNote(e.target.value)} className="input" placeholder="Dispatched via BlueDart..." />
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              {selected.status !== 'Cancelled' && (
                <button
                  type="button"
                  onClick={() => setCancelTarget(selected)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 px-3.5 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-50"
                >
                  <XCircle className="h-4 w-4" />
                  Cancel Booking &amp; Restore Stock
                </button>
              )}
              <button type="button" onClick={handleStatusSave} className="btn-primary ml-auto">
                Save Status Update
              </button>
            </div>

            {/* Record Balance Payment */}
            {selected.balanceAmount > 0 && selected.status !== 'Cancelled' && (
              <div className="rounded-2xl border border-slate-200 p-4 space-y-3">
                <p className="flex items-center gap-2 text-sm font-semibold text-navy">
                  <CreditCard className="h-4 w-4 text-volt-600" />
                  Record Advance / Balance Payment (Demo)
                </p>
                <div className="grid gap-3 sm:grid-cols-3">
                  <input
                    type="number"
                    value={payAmount}
                    onChange={(e) => setPayAmount(Number(e.target.value))}
                    className="input"
                    min={1}
                    max={selected.balanceAmount}
                  />
                  <select value={payMode} onChange={(e) => setPayMode(e.target.value as PaymentMode)} className="input">
                    <option value="UPI (Demo)">UPI (Demo)</option>
                    <option value="Card (Demo)">Card (Demo)</option>
                    <option value="Net Banking (Demo)">Net Banking (Demo)</option>
                    <option value="Cash (Showroom)">Cash (Showroom)</option>
                    <option value="Bank Transfer">Bank Transfer</option>
                  </select>
                  <button type="button" onClick={handleRecordPayment} className="btn-navy">
                    Record Payment
                  </button>
                </div>
              </div>
            )}

            {/* Reschedule delivery */}
            {selected.status !== 'Delivered' && selected.status !== 'Cancelled' && (
              <div className="rounded-2xl border border-slate-200 p-4 flex flex-wrap items-end gap-3">
                <div className="flex-1 min-w-[180px]">
                  <label className="label flex items-center gap-1.5">
                    <CalendarClock className="h-4 w-4 text-pulse-600" />
                    Reschedule Expected Delivery
                  </label>
                  <input
                    type="date"
                    value={newDeliveryDate}
                    onChange={(e) => setNewDeliveryDate(e.target.value)}
                    className="input"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (!newDeliveryDate) return;
                    rescheduleBooking(selected.id, new Date(newDeliveryDate).toISOString());
                    pushToast({ type: 'success', title: 'Delivery date updated' });
                  }}
                  className="btn-outline"
                >
                  Update Date
                </button>
              </div>
            )}

            {/* Timeline */}
            <div>
              <p className="label">Status History</p>
              <ol className="space-y-2 border-l-2 border-slate-200 pl-4">
                {selected.statusHistory.map((h, i) => (
                  <li key={i} className="relative text-xs">
                    <span className="absolute -left-[21px] top-1 h-2.5 w-2.5 rounded-full bg-volt ring-2 ring-white" />
                    <p className="font-semibold text-navy">{h.status} — <span className="font-normal text-slate-600">{h.note}</span></p>
                    <p className="text-[11px] text-slate-400">{h.by} · {formatDateTime(h.at)}</p>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        danger
        title="Cancel booking?"
        description={`Cancel ${cancelTarget?.id}? Variant stock (${cancelTarget?.quantity} unit) will automatically be restored and a demo refund entry will be created.`}
        confirmLabel="Yes, Cancel Booking"
        onConfirm={() => {
          if (cancelTarget) {
            updateBookingStatus(cancelTarget.id, 'Cancelled', 'Cancelled by admin; stock restored and demo refund recorded.');
            pushToast({ type: 'warning', title: `${cancelTarget.id} cancelled`, description: 'Stock restored & refund recorded.' });
          }
        }}
      />
    </div>
  );
};
