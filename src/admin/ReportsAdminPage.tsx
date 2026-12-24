import React, { useMemo, useState } from 'react';
import { Download, FileSpreadsheet, FileText } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { exportToCSV, exportToExcel } from '../services/export';
import { downloadReportPDF } from '../services/pdf';
import { formatDate, formatINR } from '../utils/format';

type ReportKind = 'sales' | 'bookings' | 'enquiries' | 'payments' | 'stock' | 'warranty' | 'service';

const REPORT_TABS: Array<{ id: ReportKind; label: string }> = [
  { id: 'sales', label: 'Sales' },
  { id: 'bookings', label: 'Bookings' },
  { id: 'enquiries', label: 'Enquiries' },
  { id: 'payments', label: 'Payments' },
  { id: 'stock', label: 'Stock' },
  { id: 'warranty', label: 'Warranty' },
  { id: 'service', label: 'Service' },
];

export const ReportsAdminPage: React.FC = () => {
  const bookings = useAppStore((s) => s.bookings);
  const enquiries = useAppStore((s) => s.enquiries);
  const payments = useAppStore((s) => s.payments);
  const products = useAppStore((s) => s.products);
  const warranties = useAppStore((s) => s.warranties);
  const serviceRequests = useAppStore((s) => s.serviceRequests);
  const settings = useAppStore((s) => s.settings);
  const pushToast = useAppStore((s) => s.pushToast);

  const [kind, setKind] = useState<ReportKind>('sales');
  const [fromDate, setFromDate] = useState(() => {
    const d = new Date(Date.now() - 180 * 86400000);
    return d.toISOString().slice(0, 10);
  });
  const [toDate, setToDate] = useState(() => new Date().toISOString().slice(0, 10));

  const inRange = (iso: string) => {
    const t = new Date(iso).getTime();
    const min = fromDate ? new Date(fromDate + 'T00:00:00').getTime() : 0;
    const max = toDate ? new Date(toDate + 'T23:59:59').getTime() : Infinity;
    return t >= min && t <= max;
  };

  const report = useMemo<{
    title: string;
    headers: string[];
    rows: Record<string, string | number>[];
    summary: string;
  }>(() => {
    if (kind === 'sales') {
      const list = bookings.filter((b) => b.status !== 'Cancelled' && inRange(b.createdAt));
      const total = list.reduce((s, b) => s + b.totalAmount, 0);
      const gst = list.reduce((s, b) => s + b.gstAmount, 0);
      return {
        title: 'Sales Report',
        headers: ['Invoice', 'Date', 'Customer', 'Product', 'Qty', 'Taxable', 'GST', 'Total'],
        rows: list.map((b) => ({
          Invoice: b.invoiceNo,
          Date: formatDate(b.createdAt),
          Customer: b.customerName,
          Product: `${b.productName} (${b.variantName})`,
          Qty: b.quantity,
          Taxable: Math.round(b.subtotal),
          GST: Math.round(b.gstAmount),
          Total: b.totalAmount,
        })),
        summary: `${list.length} active orders · Gross Sales ${formatINR(total)} · Total GST ${formatINR(gst)}`,
      };
    }
    if (kind === 'bookings') {
      const list = bookings.filter((b) => inRange(b.createdAt));
      return {
        title: 'Bookings Report',
        headers: ['Booking ID', 'Date', 'Customer', 'Product', 'Total', 'Paid', 'Status', 'Source'],
        rows: list.map((b) => ({
          'Booking ID': b.id,
          Date: formatDate(b.createdAt),
          Customer: b.customerName,
          Product: b.productName,
          Total: b.totalAmount,
          Paid: b.paidAmount,
          Status: b.status,
          Source: b.source,
        })),
        summary: `${list.length} bookings in selected date range`,
      };
    }
    if (kind === 'enquiries') {
      const list = enquiries.filter((e) => inRange(e.createdAt));
      return {
        title: 'Enquiries Report',
        headers: ['ID', 'Date', 'Name', 'Phone', 'City', 'Product', 'Status', 'Assigned'],
        rows: list.map((e) => ({
          ID: e.id,
          Date: formatDate(e.createdAt),
          Name: e.name,
          Phone: e.phone,
          City: e.city,
          Product: e.productName || 'General',
          Status: e.status,
          Assigned: e.assignedTo || 'Unassigned',
        })),
        summary: `${list.length} enquiries in range (${list.filter((e) => e.status === 'Converted').length} converted)`,
      };
    }
    if (kind === 'payments') {
      const list = payments.filter((p) => inRange(p.createdAt));
      const net = list.reduce((s, p) => s + (p.type === 'Refund' ? -p.amount : p.amount), 0);
      return {
        title: 'Payments Report',
        headers: ['Receipt', 'Date', 'Booking', 'Customer', 'Type', 'Mode', 'Amount', 'Status'],
        rows: list.map((p) => ({
          Receipt: p.receiptNo,
          Date: formatDate(p.createdAt),
          Booking: p.bookingId,
          Customer: p.customerName,
          Type: p.type,
          Mode: p.mode,
          Amount: p.amount,
          Status: p.status,
        })),
        summary: `${list.length} entries · Net Collections ${formatINR(net)}`,
      };
    }
    if (kind === 'stock') {
      const rows = products.flatMap((p) =>
        p.variants.map((v) => ({
          Product: p.name,
          Category: p.category,
          Variant: v.name,
          SKU: v.sku,
          StockQty: v.stockQty,
          Threshold: v.lowStockThreshold,
          UnitValue: p.offerPrice + v.priceDelta,
          Health: v.stockQty <= v.lowStockThreshold ? 'Low' : 'Healthy',
        })),
      );
      const val = rows.reduce((s, r) => s + r.StockQty * r.UnitValue, 0);
      return {
        title: 'Stock Valuation Report',
        headers: ['Product', 'Category', 'Variant', 'SKU', 'StockQty', 'Threshold', 'UnitValue', 'Health'],
        rows,
        summary: `${rows.length} variant SKUs · Est. Retail Value ${formatINR(val)}`,
      };
    }
    if (kind === 'warranty') {
      const list = warranties.filter((w) => inRange(w.createdAt));
      return {
        title: 'Warranty Report',
        headers: ['Certificate', 'Customer', 'Product', 'Serial No', 'Purchase', 'Expiry', 'Status'],
        rows: list.map((w) => ({
          Certificate: w.certificateNo,
          Customer: w.customerName,
          Product: w.productName,
          'Serial No': w.serialNumber,
          Purchase: formatDate(w.purchaseDate),
          Expiry: formatDate(w.expiryDate),
          Status: w.status,
        })),
        summary: `${list.length} registrations (${list.filter((w) => w.status === 'Approved').length} approved)`,
      };
    }
    const list = serviceRequests.filter((s) => inRange(s.createdAt));
    return {
      title: 'Service Report',
      headers: ['Ticket', 'Date', 'Customer', 'Product', 'Issue', 'Priority', 'Technician', 'Status'],
      rows: list.map((s) => ({
        Ticket: s.id,
        Date: formatDate(s.createdAt),
        Customer: s.customerName,
        Product: s.productName,
        Issue: s.issueType,
        Priority: s.priority,
        Technician: s.assignedTo || 'Unassigned',
        Status: s.status,
      })),
      summary: `${list.length} tickets (${list.filter((s) => s.status === 'Resolved' || s.status === 'Closed').length} resolved/closed)`,
    };
  }, [kind, fromDate, toDate, bookings, enquiries, payments, products, warranties, serviceRequests]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-navy">Reports &amp; Exports</h1>
          <p className="text-sm text-slate-600">{report.summary}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              exportToCSV(`ev_sigma_${kind}_report`, report.rows);
              pushToast({ type: 'success', title: 'CSV exported' });
            }}
            className="btn-outline py-2 px-3.5 text-xs"
          >
            <Download className="h-3.5 w-3.5" /> CSV
          </button>
          <button
            type="button"
            onClick={() => {
              exportToExcel(`ev_sigma_${kind}_report`, report.title, report.rows);
              pushToast({ type: 'success', title: 'Excel (.xlsx) exported' });
            }}
            className="btn-outline py-2 px-3.5 text-xs"
          >
            <FileSpreadsheet className="h-3.5 w-3.5 text-volt-700" /> Excel
          </button>
          <button
            type="button"
            onClick={() => {
              downloadReportPDF(
                report.title,
                report.headers,
                report.rows.map((r) => report.headers.map((h) => r[h] ?? '')),
                settings,
                report.summary,
              );
              pushToast({ type: 'success', title: 'PDF report exported' });
            }}
            className="btn-navy py-2 px-3.5 text-xs"
          >
            <FileText className="h-3.5 w-3.5" /> PDF
          </button>
        </div>
      </div>

      <div className="card p-4 flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-wrap gap-1.5">
          {REPORT_TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setKind(t.id)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                kind === t.id ? 'bg-navy text-white' : 'bg-slate-100 text-slate-600'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
        {kind !== 'stock' && (
          <div className="flex items-center gap-2 text-xs">
            <input type="date" value={fromDate} onChange={(e) => setFromDate(e.target.value)} className="input py-1.5 text-xs w-36" />
            <span className="text-slate-400">to</span>
            <input type="date" value={toDate} onChange={(e) => setToDate(e.target.value)} className="input py-1.5 text-xs w-36" />
          </div>
        )}
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto thin-scroll">
          <table className="w-full min-w-[760px] divide-y divide-slate-200">
            <thead className="bg-slate-50">
              <tr>
                {report.headers.map((h) => (
                  <th key={h} className="table-th">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {report.rows.length === 0 ? (
                <tr>
                  <td colSpan={report.headers.length} className="px-4 py-10 text-center text-sm text-slate-500">
                    No records match this date range.
                  </td>
                </tr>
              ) : (
                report.rows.map((r, i) => (
                  <tr key={i} className="hover:bg-slate-50/70">
                    {report.headers.map((h) => (
                      <td key={h} className="table-td text-xs whitespace-nowrap">
                        {typeof r[h] === 'number' && ['Total', 'Paid', 'Taxable', 'GST', 'Amount', 'UnitValue'].includes(h)
                          ? formatINR(r[h] as number)
                          : String(r[h] ?? '')}
                      </td>
                    ))}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
