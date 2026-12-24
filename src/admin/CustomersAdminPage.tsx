import React, { useMemo, useState } from 'react';
import { Search, Eye } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { Modal } from '../components/Modal';
import { StatusBadge } from '../components/StatusBadge';
import { formatDate, formatINR } from '../utils/format';

export const CustomersAdminPage: React.FC = () => {
  const customers = useAppStore((s) => s.customers);
  const bookings = useAppStore((s) => s.bookings);
  const payments = useAppStore((s) => s.payments);
  const warranties = useAppStore((s) => s.warranties);
  const serviceRequests = useAppStore((s) => s.serviceRequests);

  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return customers.filter(
      (c) => !q || c.name.toLowerCase().includes(q) || c.phone.includes(q) || c.city.toLowerCase().includes(q),
    );
  }, [customers, search]);

  const selected = customers.find((c) => c.id === selectedId);
  const custBookings = selected ? bookings.filter((b) => b.customerId === selected.id) : [];
  const custPayments = selected ? payments.filter((p) => p.customerId === selected.id) : [];
  const custWarranties = selected ? warranties.filter((w) => w.customerId === selected.id) : [];
  const custServices = selected ? serviceRequests.filter((s) => s.customerId === selected.id) : [];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl font-bold text-navy">Customers Directory</h1>
        <p className="text-sm text-slate-600">{customers.length} customers — auto-created from website bookings and app OTP sign-ups.</p>
      </div>

      <div className="card p-4">
        <div className="relative max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search name, phone, city..." className="input pl-9" />
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto thin-scroll">
          <table className="w-full min-w-[760px] divide-y divide-slate-200">
            <thead className="bg-slate-50">
              <tr>
                <th className="table-th">Customer</th>
                <th className="table-th">Location</th>
                <th className="table-th">Orders</th>
                <th className="table-th">Total Paid</th>
                <th className="table-th">Source</th>
                <th className="table-th">Joined</th>
                <th className="table-th text-right">Profile</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {filtered.map((c) => {
                const orders = bookings.filter((b) => b.customerId === c.id);
                const paid = orders.filter((b) => b.status !== 'Cancelled').reduce((s, b) => s + b.paidAmount, 0);
                return (
                  <tr key={c.id} className="hover:bg-slate-50/70">
                    <td className="table-td">
                      <p className="font-semibold text-navy">{c.name}</p>
                      <p className="text-xs text-slate-500">{c.phone} · {c.email}</p>
                    </td>
                    <td className="table-td">{c.city}, {c.state}</td>
                    <td className="table-td tnum font-semibold">{orders.length}</td>
                    <td className="table-td tnum font-semibold text-navy">{formatINR(paid)}</td>
                    <td className="table-td capitalize">{c.source}</td>
                    <td className="table-td text-xs text-slate-500">{formatDate(c.createdAt)}</td>
                    <td className="table-td text-right">
                      <button type="button" onClick={() => setSelectedId(c.id)} className="btn-outline px-3 py-1.5 text-xs">
                        <Eye className="h-3.5 w-3.5" />
                        View
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelectedId(null)}
        title={selected?.name || ''}
        subtitle={selected ? `${selected.phone} · ${selected.email} · ${selected.address}` : ''}
        size="xl"
      >
        {selected && (
          <div className="space-y-6">
            <div>
              <h3 className="mb-2 font-display text-sm font-semibold text-navy">Products &amp; Bookings ({custBookings.length})</h3>
              {custBookings.length === 0 ? (
                <p className="text-xs text-slate-500">No bookings yet.</p>
              ) : (
                <div className="divide-y divide-slate-100 rounded-xl border border-slate-200">
                  {custBookings.map((b) => (
                    <div key={b.id} className="flex flex-wrap items-center justify-between gap-2 p-3 text-sm">
                      <div>
                        <p className="font-semibold text-navy">{b.id} — {b.productName} ({b.variantName})</p>
                        <p className="text-xs text-slate-500">{formatDate(b.createdAt)} · Serial: {b.serialNumber || 'Pending'}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="tnum font-semibold">{formatINR(b.totalAmount)}</span>
                        <StatusBadge status={b.status} />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              <div>
                <h3 className="mb-2 font-display text-sm font-semibold text-navy">Warranties ({custWarranties.length})</h3>
                <div className="space-y-2">
                  {custWarranties.length === 0 && <p className="text-xs text-slate-500">No warranty registrations.</p>}
                  {custWarranties.map((w) => (
                    <div key={w.id} className="rounded-xl border border-slate-200 p-3 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-navy">{w.productName}</span>
                        <StatusBadge status={w.status} />
                      </div>
                      <p className="mt-1 text-slate-500">SN: {w.serialNumber} · Exp: {formatDate(w.expiryDate)}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="mb-2 font-display text-sm font-semibold text-navy">Service Tickets ({custServices.length})</h3>
                <div className="space-y-2">
                  {custServices.length === 0 && <p className="text-xs text-slate-500">No service requests.</p>}
                  {custServices.map((sr) => (
                    <div key={sr.id} className="rounded-xl border border-slate-200 p-3 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-navy">{sr.id} · {sr.issueType}</span>
                        <StatusBadge status={sr.status} />
                      </div>
                      <p className="mt-1 text-slate-500">{formatDate(sr.createdAt)} · {sr.assignedTo || 'Unassigned'}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <h3 className="mb-2 font-display text-sm font-semibold text-navy">Payments ({custPayments.length})</h3>
              <div className="space-y-1.5">
                {custPayments.map((p) => (
                  <div key={p.id} className="flex items-center justify-between rounded-lg bg-surface px-3 py-2 text-xs">
                    <span className="font-medium text-navy">{p.receiptNo} ({p.type} · {p.mode})</span>
                    <span className="tnum font-semibold text-navy">{formatINR(p.amount)} · {p.status}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
