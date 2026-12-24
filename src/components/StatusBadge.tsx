import React from 'react';
import { cn } from '../utils/format';

const COLOR_MAP: Record<string, string> = {
  // Booking / Delivery
  Pending: 'bg-amber-50 text-amber-800 ring-amber-200',
  Confirmed: 'bg-sky-50 text-sky-800 ring-sky-200',
  Packed: 'bg-indigo-50 text-indigo-800 ring-indigo-200',
  Dispatched: 'bg-cyan-50 text-cyan-800 ring-cyan-200',
  Delivered: 'bg-emerald-50 text-emerald-800 ring-emerald-200',
  Cancelled: 'bg-rose-50 text-rose-800 ring-rose-200',
  // Payment
  Paid: 'bg-emerald-50 text-emerald-800 ring-emerald-200',
  Partial: 'bg-amber-50 text-amber-800 ring-amber-200',
  Success: 'bg-emerald-50 text-emerald-800 ring-emerald-200',
  Failed: 'bg-rose-50 text-rose-800 ring-rose-200',
  Refunded: 'bg-slate-100 text-slate-700 ring-slate-200',
  // Enquiry
  New: 'bg-sky-50 text-sky-800 ring-sky-200',
  'In Follow-up': 'bg-amber-50 text-amber-800 ring-amber-200',
  Converted: 'bg-emerald-50 text-emerald-800 ring-emerald-200',
  Closed: 'bg-slate-100 text-slate-700 ring-slate-200',
  // Warranty
  Approved: 'bg-emerald-50 text-emerald-800 ring-emerald-200',
  Rejected: 'bg-rose-50 text-rose-800 ring-rose-200',
  Expired: 'bg-slate-100 text-slate-700 ring-slate-200',
  // Service
  Open: 'bg-sky-50 text-sky-800 ring-sky-200',
  Assigned: 'bg-indigo-50 text-indigo-800 ring-indigo-200',
  'In Progress': 'bg-amber-50 text-amber-800 ring-amber-200',
  Resolved: 'bg-emerald-50 text-emerald-800 ring-emerald-200',
  // Priority
  High: 'bg-rose-50 text-rose-800 ring-rose-200',
  Medium: 'bg-amber-50 text-amber-800 ring-amber-200',
  Low: 'bg-slate-100 text-slate-700 ring-slate-200',
  // Publish
  Published: 'bg-emerald-50 text-emerald-800 ring-emerald-200',
  Draft: 'bg-slate-100 text-slate-600 ring-slate-200',
};

export const StatusBadge: React.FC<{ status: string; className?: string }> = ({ status, className }) => {
  const tone = COLOR_MAP[status] || 'bg-slate-100 text-slate-700 ring-slate-200';
  return (
    <span
      className={cn(
        'inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset',
        tone,
        className,
      )}
    >
      {status}
    </span>
  );
};
