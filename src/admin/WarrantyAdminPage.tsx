import React, { useMemo, useState } from 'react';
import { CheckCircle2, XCircle, Download, Search } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { StatusBadge } from '../components/StatusBadge';
import { Modal } from '../components/Modal';
import { downloadWarrantyCertificatePDF } from '../services/pdf';
import { formatDate } from '../utils/format';
import type { WarrantyRegistration, WarrantyStatus } from '../types';

export const WarrantyAdminPage: React.FC = () => {
  const warranties = useAppStore((s) => s.warranties);
  const settings = useAppStore((s) => s.settings);
  const approveWarranty = useAppStore((s) => s.approveWarranty);
  const rejectWarranty = useAppStore((s) => s.rejectWarranty);
  const pushToast = useAppStore((s) => s.pushToast);

  const [filter, setFilter] = useState<'All' | WarrantyStatus>('All');
  const [search, setSearch] = useState('');
  const [rejectTarget, setRejectTarget] = useState<WarrantyRegistration | null>(null);
  const [reason, setReason] = useState('Serial number does not match invoice record.');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return warranties.filter((w) => {
      if (filter !== 'All' && w.status !== filter) return false;
      if (
        q &&
        !w.customerName.toLowerCase().includes(q) &&
        !w.serialNumber.toLowerCase().includes(q) &&
        !w.certificateNo.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [warranties, filter, search]);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl font-bold text-navy">Warranty Registrations</h1>
        <p className="text-sm text-slate-600">Approving a warranty sends a notification to the Customer App and unlocks PDF certificate download.</p>
      </div>

      <div className="card p-4 flex flex-wrap gap-3 items-center justify-between">
        <div className="relative flex-1 min-w-[220px] max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search customer, serial no, cert no..." className="input pl-9" />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {(['All', 'Pending', 'Approved', 'Rejected'] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setFilter(s)}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                filter === s ? 'bg-navy text-white' : 'bg-slate-100 text-slate-600'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto thin-scroll">
          <table className="w-full min-w-[880px] divide-y divide-slate-200">
            <thead className="bg-slate-50">
              <tr>
                <th className="table-th">Certificate / ID</th>
                <th className="table-th">Customer</th>
                <th className="table-th">Product &amp; Serial</th>
                <th className="table-th">Purchase Date</th>
                <th className="table-th">Validity</th>
                <th className="table-th">Status</th>
                <th className="table-th text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {filtered.map((w) => (
                <tr key={w.id} className="hover:bg-slate-50/70">
                  <td className="table-td">
                    <p className="font-semibold text-navy">{w.certificateNo}</p>
                    <p className="text-[11px] text-slate-500">{w.id}</p>
                  </td>
                  <td className="table-td">
                    <p className="font-medium text-navy">{w.customerName}</p>
                    <p className="text-xs text-slate-500">{w.customerPhone}</p>
                  </td>
                  <td className="table-td">
                    <p className="font-medium text-navy">{w.productName}</p>
                    <p className="text-xs font-mono text-slate-600">{w.serialNumber}</p>
                  </td>
                  <td className="table-td text-xs">{formatDate(w.purchaseDate)}</td>
                  <td className="table-td text-xs">
                    {w.expiryDate ? `${formatDate(w.startDate)} → ${formatDate(w.expiryDate)}` : `${w.warrantyMonths} months`}
                  </td>
                  <td className="table-td"><StatusBadge status={w.status} /></td>
                  <td className="table-td text-right">
                    <div className="inline-flex items-center gap-1.5">
                      {w.status === 'Pending' && (
                        <>
                          <button
                            type="button"
                            onClick={() => {
                              approveWarranty(w.id);
                              pushToast({
                                type: 'success',
                                title: `Approved ${w.certificateNo}`,
                                description: 'Customer can now download PDF certificate in /app.',
                              });
                            }}
                            className="inline-flex items-center gap-1 rounded-lg bg-volt px-2.5 py-1.5 text-xs font-semibold text-navy hover:bg-volt-400"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Approve
                          </button>
                          <button
                            type="button"
                            onClick={() => setRejectTarget(w)}
                            className="inline-flex items-center gap-1 rounded-lg border border-rose-200 px-2.5 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-50"
                          >
                            <XCircle className="h-3.5 w-3.5" />
                            Reject
                          </button>
                        </>
                      )}
                      {w.status === 'Approved' && (
                        <button
                          type="button"
                          onClick={() => downloadWarrantyCertificatePDF(w, settings)}
                          className="btn-outline px-2.5 py-1.5 text-xs"
                        >
                          <Download className="h-3.5 w-3.5" />
                          Certificate PDF
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        open={Boolean(rejectTarget)}
        onClose={() => setRejectTarget(null)}
        title={`Reject ${rejectTarget?.id || ''}`}
        subtitle="Provide a clear reason so the customer can resubmit."
      >
        <div className="space-y-4">
          <div>
            <label className="label">Rejection reason</label>
            <textarea rows={3} value={reason} onChange={(e) => setReason(e.target.value)} className="input" />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setRejectTarget(null)} className="btn-outline">Cancel</button>
            <button
              type="button"
              onClick={() => {
                if (rejectTarget) {
                  rejectWarranty(rejectTarget.id, reason);
                  pushToast({ type: 'warning', title: `${rejectTarget.id} rejected` });
                  setRejectTarget(null);
                }
              }}
              className="btn-danger"
            >
              Confirm Reject
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
