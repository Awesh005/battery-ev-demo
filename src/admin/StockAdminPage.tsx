import React, { useState } from 'react';
import { ArrowDownLeft, ArrowUpRight, AlertTriangle, Plus } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { Modal } from '../components/Modal';
import { formatDateTime } from '../utils/format';

export const StockAdminPage: React.FC = () => {
  const products = useAppStore((s) => s.products);
  const stockLedger = useAppStore((s) => s.stockLedger);
  const adjustStock = useAppStore((s) => s.adjustStock);
  const pushToast = useAppStore((s) => s.pushToast);

  const [modalOpen, setModalOpen] = useState(false);
  const [productId, setProductId] = useState(products[0]?.id || '');
  const [variantId, setVariantId] = useState(products[0]?.variants[0]?.id || '');
  const [type, setType] = useState<'IN' | 'OUT' | 'ADJUST'>('IN');
  const [quantity, setQuantity] = useState(5);
  const [reason, setReason] = useState('New warehouse shipment GRN');

  const selectedProduct = products.find((p) => p.id === productId);
  const lowCount = products.flatMap((p) => p.variants.filter((v) => v.stockQty <= v.lowStockThreshold)).length;

  const openAdjustFor = (pId: string, vId: string) => {
    setProductId(pId);
    setVariantId(vId);
    setType('IN');
    setQuantity(5);
    setReason('Restock shipment');
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    adjustStock({ productId, variantId, type, quantity, reason });
    pushToast({ type: 'success', title: 'Stock ledger updated' });
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-navy">Stock &amp; Inventory Ledger</h1>
          <p className="text-sm text-slate-600">
            Auto-reduces on confirmed bookings and restores on cancellations.{' '}
            {lowCount > 0 && <span className="font-semibold text-rose-600">{lowCount} low-stock alert{lowCount > 1 ? 's' : ''}.</span>}
          </p>
        </div>
        <button type="button" onClick={() => setModalOpen(true)} className="btn-primary">
          <Plus className="h-4 w-4" />
          Stock In / Out
        </button>
      </div>

      {/* Variant-wise stock table */}
      <div className="card overflow-hidden">
        <div className="border-b border-slate-200 px-5 py-3.5">
          <h2 className="font-display text-sm font-semibold text-navy">Model &amp; Variant Inventory</h2>
        </div>
        <div className="overflow-x-auto thin-scroll">
          <table className="w-full min-w-[740px] divide-y divide-slate-200">
            <thead className="bg-slate-50">
              <tr>
                <th className="table-th">Product</th>
                <th className="table-th">Variant</th>
                <th className="table-th">SKU</th>
                <th className="table-th">Available Qty</th>
                <th className="table-th">Threshold</th>
                <th className="table-th">Health</th>
                <th className="table-th text-right">Adjust</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {products.flatMap((p) =>
                p.variants.map((v) => {
                  const low = v.stockQty <= v.lowStockThreshold;
                  return (
                    <tr key={v.id} className={low ? 'bg-rose-50/40' : 'hover:bg-slate-50/70'}>
                      <td className="table-td font-semibold text-navy">{p.name}</td>
                      <td className="table-td">
                        <span className="inline-flex items-center gap-2">
                          <span className="h-3.5 w-3.5 rounded-full border border-slate-300" style={{ backgroundColor: v.colorHex }} />
                          {v.name}
                        </span>
                      </td>
                      <td className="table-td font-mono text-xs text-slate-600">{v.sku}</td>
                      <td className="table-td tnum font-bold text-navy">{v.stockQty}</td>
                      <td className="table-td tnum text-slate-500">{v.lowStockThreshold}</td>
                      <td className="table-td">
                        {v.stockQty === 0 ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-semibold text-rose-800">
                            Out of stock
                          </span>
                        ) : low ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                            <AlertTriangle className="h-3 w-3" /> Low stock
                          </span>
                        ) : (
                          <span className="inline-flex rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                            Healthy
                          </span>
                        )}
                      </td>
                      <td className="table-td text-right">
                        <button type="button" onClick={() => openAdjustFor(p.id, v.id)} className="btn-outline px-3 py-1.5 text-xs">
                          Update
                        </button>
                      </td>
                    </tr>
                  );
                }),
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Ledger */}
      <div className="card overflow-hidden">
        <div className="border-b border-slate-200 px-5 py-3.5">
          <h2 className="font-display text-sm font-semibold text-navy">Stock In / Out Ledger</h2>
        </div>
        <div className="overflow-x-auto thin-scroll">
          <table className="w-full min-w-[760px] divide-y divide-slate-200">
            <thead className="bg-slate-50">
              <tr>
                <th className="table-th">Date</th>
                <th className="table-th">Type</th>
                <th className="table-th">Model / Variant</th>
                <th className="table-th">Qty</th>
                <th className="table-th">Balance After</th>
                <th className="table-th">Reason</th>
                <th className="table-th">By</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {stockLedger.slice(0, 30).map((row) => (
                <tr key={row.id}>
                  <td className="table-td text-xs text-slate-500 whitespace-nowrap">{formatDateTime(row.createdAt)}</td>
                  <td className="table-td">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        row.type === 'IN'
                          ? 'bg-emerald-50 text-emerald-700'
                          : row.type === 'OUT'
                            ? 'bg-rose-50 text-rose-700'
                            : 'bg-sky-50 text-sky-700'
                      }`}
                    >
                      {row.type === 'IN' ? <ArrowDownLeft className="h-3 w-3" /> : <ArrowUpRight className="h-3 w-3" />}
                      {row.type}
                    </span>
                  </td>
                  <td className="table-td">
                    <span className="font-medium text-navy">{row.productName}</span>{' '}
                    <span className="text-xs text-slate-500">({row.variantName})</span>
                  </td>
                  <td className="table-td tnum font-semibold">{row.quantity}</td>
                  <td className="table-td tnum">{row.balanceAfter}</td>
                  <td className="table-td text-xs text-slate-600">{row.reason}</td>
                  <td className="table-td text-xs text-slate-500">{row.by}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Adjust Inventory Stock">
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="label">Product</label>
            <select
              value={productId}
              onChange={(e) => {
                setProductId(e.target.value);
                const firstVar = products.find((p) => p.id === e.target.value)?.variants[0];
                if (firstVar) setVariantId(firstVar.id);
              }}
              className="input"
            >
              {products.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Variant</label>
            <select value={variantId} onChange={(e) => setVariantId(e.target.value)} className="input">
              {selectedProduct?.variants.map((v) => (
                <option key={v.id} value={v.id}>{v.name} (Current: {v.stockQty})</option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Movement Type</label>
              <select value={type} onChange={(e) => setType(e.target.value as typeof type)} className="input">
                <option value="IN">Stock IN (Add)</option>
                <option value="OUT">Stock OUT (Deduct)</option>
                <option value="ADJUST">Set Exact Qty</option>
              </select>
            </div>
            <div>
              <label className="label">Quantity</label>
              <input type="number" min={0} value={quantity} onChange={(e) => setQuantity(Number(e.target.value))} className="input" required />
            </div>
          </div>
          <div>
            <label className="label">Reason / GRN Reference</label>
            <input value={reason} onChange={(e) => setReason(e.target.value)} className="input" required />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-outline">Cancel</button>
            <button type="submit" className="btn-primary">Save Stock Movement</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
