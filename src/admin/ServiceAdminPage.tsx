import React, { useMemo, useState } from 'react';
import { Search, Wrench } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { StatusBadge } from '../components/StatusBadge';
import { Modal } from '../components/Modal';
import { formatDate, formatDateTime } from '../utils/format';
import type { ServicePriority, ServiceStatus } from '../types';

const STATUSES: ServiceStatus[] = ['Open', 'Assigned', 'In Progress', 'Resolved', 'Closed'];

export const ServiceAdminPage: React.FC = () => {
  const requests = useAppStore((s) => s.serviceRequests);
  const staff = useAppStore((s) => s.staff);
  const updateServiceRequest = useAppStore((s) => s.updateServiceRequest);
  const pushToast = useAppStore((s) => s.pushToast);

  const [statusFilter, setStatusFilter] = useState<'All' | ServiceStatus>('All');
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const [nextStatus, setNextStatus] = useState<ServiceStatus>('Assigned');
  const [assignedTo, setAssignedTo] = useState('');
  const [priority, setPriority] = useState<ServicePriority>('Medium');
  const [remark, setRemark] = useState('');

  const selected = requests.find((r) => r.id === selectedId);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return requests.filter((r) => {
      if (statusFilter !== 'All' && r.status !== statusFilter) return false;
      if (q && !r.id.toLowerCase().includes(q) && !r.customerName.toLowerCase().includes(q) && !r.issueType.toLowerCase().includes(q) && !r.serialNumber.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [requests, statusFilter, search]);

  const openTicket = (id: string) => {
    const t = requests.find((r) => r.id === id);
    if (!t) return;
    setSelectedId(id);
    setNextStatus(t.status);
    setAssignedTo(t.assignedTo || 'Vikram Nair');
    setPriority(t.priority);
    setRemark('');
  };

  const saveTicket = () => {
    if (!selected) return;
    updateServiceRequest({
      id: selected.id,
      status: nextStatus,
      assignedTo: assignedTo || undefined,
      priority,
      remark: remark.trim() || undefined,
    });
    pushToast({
      type: 'success',
      title: `${selected.id} updated to ${nextStatus}`,
      description: 'Timeline & notification synced to Customer App.',
    });
    setRemark('');
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl font-bold text-navy">Service &amp; Help Desk</h1>
        <p className="text-sm text-slate-600">Assign technicians and update ticket status — timelines appear live in the Customer App.</p>
      </div>

      <div className="card p-4 flex flex-wrap gap-3 items-center justify-between">
        <div className="relative flex-1 min-w-[220px] max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search ticket, customer, issue, SN..." className="input pl-9" />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {(['All', ...STATUSES] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                statusFilter === st ? 'bg-navy text-white' : 'bg-slate-100 text-slate-600'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto thin-scroll">
          <table className="w-full min-w-[880px] divide-y divide-slate-200">
            <thead className="bg-slate-50">
              <tr>
                <th className="table-th">Ticket</th>
                <th className="table-th">Customer</th>
                <th className="table-th">Product / Serial</th>
                <th className="table-th">Issue</th>
                <th className="table-th">Priority</th>
                <th className="table-th">Technician</th>
                <th className="table-th">Status</th>
                <th className="table-th text-right">Manage</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {filtered.map((r) => (
                <tr key={r.id} className="hover:bg-slate-50/70">
                  <td className="table-td">
                    <p className="font-semibold text-navy">{r.id}</p>
                    <p className="text-[11px] text-slate-500">{formatDate(r.createdAt)}</p>
                  </td>
                  <td className="table-td">
                    <p className="font-medium text-navy">{r.customerName}</p>
                    <p className="text-xs text-slate-500">{r.customerPhone}</p>
                  </td>
                  <td className="table-td">
                    <p className="font-medium text-navy">{r.productName}</p>
                    <p className="text-xs font-mono text-slate-500">{r.serialNumber}</p>
                  </td>
                  <td className="table-td max-w-[200px] truncate">{r.issueType}</td>
                  <td className="table-td"><StatusBadge status={r.priority} /></td>
                  <td className="table-td text-xs">{r.assignedTo || 'Unassigned'}</td>
                  <td className="table-td"><StatusBadge status={r.status} /></td>
                  <td className="table-td text-right">
                    <button type="button" onClick={() => openTicket(r.id)} className="btn-outline px-3 py-1.5 text-xs">
                      <Wrench className="h-3.5 w-3.5" />
                      Open
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelectedId(null)}
        title={selected ? `${selected.id} — ${selected.issueType}` : ''}
        subtitle={selected ? `${selected.customerName} · ${selected.productName} (${selected.serialNumber})` : ''}
        size="lg"
      >
        {selected && (
          <div className="space-y-5">
            <div className="rounded-xl bg-surface p-4 text-sm text-slate-700 border border-slate-200/70">
              <p className="text-xs font-semibold text-slate-500 mb-1">Reported Description</p>
              {selected.description}
              {selected.photos.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {selected.photos.map((src, i) => (
                    <img key={i} src={src} alt="Issue attachment" className="h-20 w-24 rounded-lg object-cover border border-slate-200" />
                  ))}
                </div>
              )}
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label className="label">Status</label>
                <select value={nextStatus} onChange={(e) => setNextStatus(e.target.value as ServiceStatus)} className="input">
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">Assigned Technician</label>
                <select value={assignedTo} onChange={(e) => setAssignedTo(e.target.value)} className="input">
                  <option value="">Unassigned</option>
                  {staff.map((u) => (
                    <option key={u.id} value={u.name}>{u.name} ({u.roleLabel})</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">Priority</label>
                <select value={priority} onChange={(e) => setPriority(e.target.value as ServicePriority)} className="input">
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                </select>
              </div>
            </div>

            <div>
              <label className="label">Update Remark (visible to customer)</label>
              <input
                value={remark}
                onChange={(e) => setRemark(e.target.value)}
                placeholder="e.g., Replaced BMS fuse and tested 10 km ride."
                className="input"
              />
            </div>

            <div className="flex justify-end">
              <button type="button" onClick={saveTicket} className="btn-primary">
                Save Update &amp; Notify Customer
              </button>
            </div>

            <div className="border-t border-slate-200 pt-4">
              <p className="label">Service Status Timeline</p>
              <ol className="space-y-2.5 border-l-2 border-slate-200 pl-4 mt-2">
                {selected.timeline.map((t, i) => (
                  <li key={i} className="relative text-xs">
                    <span className="absolute -left-[21px] top-1 h-2.5 w-2.5 rounded-full bg-volt ring-2 ring-white" />
                    <p className="font-semibold text-navy">{t.status}: <span className="font-normal text-slate-700">{t.remark}</span></p>
                    <p className="text-[11px] text-slate-400">{t.by} · {formatDateTime(t.at)}</p>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
