import React, { useMemo, useState } from 'react';
import { Search, Download, MessageSquarePlus } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { StatusBadge } from '../components/StatusBadge';
import { Modal } from '../components/Modal';
import { exportToCSV } from '../services/export';
import { formatDate, formatDateTime } from '../utils/format';
import type { Enquiry, EnquiryStatus } from '../types';

const STATUSES: EnquiryStatus[] = ['New', 'In Follow-up', 'Converted', 'Closed'];

export const EnquiriesAdminPage: React.FC = () => {
  const enquiries = useAppStore((s) => s.enquiries);
  const staff = useAppStore((s) => s.staff);
  const updateEnquiry = useAppStore((s) => s.updateEnquiry);
  const addEnquiryNote = useAppStore((s) => s.addEnquiryNote);
  const pushToast = useAppStore((s) => s.pushToast);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | EnquiryStatus>('All');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [noteText, setNoteText] = useState('');

  const selected: Enquiry | undefined = enquiries.find((e) => e.id === selectedId);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return enquiries.filter((e) => {
      if (statusFilter !== 'All' && e.status !== statusFilter) return false;
      if (q && !e.name.toLowerCase().includes(q) && !e.phone.includes(q) && !e.id.toLowerCase().includes(q) && !(e.productName || '').toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [enquiries, search, statusFilter]);

  const handleExport = () => {
    exportToCSV(
      'ev_sigma_enquiries',
      filtered.map((e) => ({
        ID: e.id,
        Date: formatDate(e.createdAt),
        Name: e.name,
        Phone: e.phone,
        City: e.city,
        Product: e.productName || 'General',
        Status: e.status,
        AssignedTo: e.assignedTo || '',
        Source: e.source,
        Message: e.message,
      })),
    );
    pushToast({ type: 'success', title: 'Enquiries CSV exported' });
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-navy">Enquiries &amp; Leads</h1>
          <p className="text-sm text-slate-600">{filtered.length} enquiries shown. Website submissions land here instantly.</p>
        </div>
        <button type="button" onClick={handleExport} className="btn-outline">
          <Download className="h-4 w-4" />
          Export CSV
        </button>
      </div>

      <div className="card p-4 flex flex-wrap gap-3 items-center justify-between">
        <div className="relative flex-1 min-w-[220px] max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search name, phone, ID, model..." className="input pl-9" />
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
          <table className="w-full min-w-[820px] divide-y divide-slate-200">
            <thead className="bg-slate-50">
              <tr>
                <th className="table-th">ID</th>
                <th className="table-th">Customer</th>
                <th className="table-th">Model</th>
                <th className="table-th">Source</th>
                <th className="table-th">Assigned To</th>
                <th className="table-th">Status</th>
                <th className="table-th">Date</th>
                <th className="table-th text-right">Follow-up</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {filtered.map((e) => (
                <tr key={e.id} className="hover:bg-slate-50/70">
                  <td className="table-td font-semibold text-navy">{e.id}</td>
                  <td className="table-td">
                    <p className="font-medium text-navy">{e.name}</p>
                    <p className="text-xs text-slate-500">{e.phone} · {e.city}</p>
                  </td>
                  <td className="table-td">{e.productName || 'General'}</td>
                  <td className="table-td capitalize">{e.source}</td>
                  <td className="table-td">
                    <select
                      value={e.assignedTo || ''}
                      onChange={(ev) => {
                        updateEnquiry(e.id, { assignedTo: ev.target.value || undefined });
                        pushToast({ type: 'info', title: `Assigned ${e.id}` });
                      }}
                      className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs"
                    >
                      <option value="">Unassigned</option>
                      {staff.map((u) => (
                        <option key={u.id} value={u.name}>{u.name}</option>
                      ))}
                    </select>
                  </td>
                  <td className="table-td">
                    <StatusBadge status={e.status} />
                  </td>
                  <td className="table-td text-xs text-slate-500 whitespace-nowrap">{formatDate(e.createdAt)}</td>
                  <td className="table-td text-right">
                    <button
                      type="button"
                      onClick={() => setSelectedId(e.id)}
                      className="btn-outline px-3 py-1.5 text-xs"
                    >
                      <MessageSquarePlus className="h-3.5 w-3.5" />
                      Open ({e.notes.length})
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Follow-up Modal */}
      <Modal
        open={Boolean(selected)}
        onClose={() => setSelectedId(null)}
        title={selected ? `${selected.id} — ${selected.name}` : ''}
        subtitle={selected ? `${selected.phone} · ${selected.city} · ${selected.productName || 'General enquiry'}` : ''}
        size="lg"
      >
        {selected && (
          <div className="space-y-5">
            <div className="rounded-xl bg-surface p-4 text-sm text-slate-700 border border-slate-200/70">
              <p className="text-xs font-semibold text-slate-500 mb-1">Enquiry Message</p>
              {selected.message}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label">Update Status</label>
                <select
                  value={selected.status}
                  onChange={(ev) => {
                    updateEnquiry(selected.id, { status: ev.target.value as EnquiryStatus });
                    pushToast({ type: 'success', title: `Status updated to ${ev.target.value}` });
                  }}
                  className="input"
                >
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">Assign Staff</label>
                <select
                  value={selected.assignedTo || ''}
                  onChange={(ev) => updateEnquiry(selected.id, { assignedTo: ev.target.value || undefined })}
                  className="input"
                >
                  <option value="">Unassigned</option>
                  {staff.map((u) => (
                    <option key={u.id} value={u.name}>{u.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <p className="label">Follow-up Notes</p>
              <div className="space-y-2 mb-3">
                {selected.notes.length === 0 && (
                  <p className="text-xs text-slate-500">No follow-up notes yet.</p>
                )}
                {selected.notes.map((n) => (
                  <div key={n.id} className="rounded-xl border border-slate-200 bg-white p-3 text-sm">
                    <p className="text-slate-800">{n.text}</p>
                    <p className="mt-1 text-[11px] text-slate-400">{n.by} · {formatDateTime(n.at)}</p>
                  </div>
                ))}
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!noteText.trim()) return;
                  addEnquiryNote(selected.id, noteText);
                  setNoteText('');
                  pushToast({ type: 'success', title: 'Follow-up note added' });
                }}
                className="flex gap-2"
              >
                <input
                  value={noteText}
                  onChange={(e) => setNoteText(e.target.value)}
                  placeholder="Add call summary or next follow-up..."
                  className="input flex-1"
                />
                <button type="submit" className="btn-navy shrink-0">Add Note</button>
              </form>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
