import React, { useState } from 'react';
import { Plus, Pencil, Trash2, Eye, EyeOff, Upload, X } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { Modal } from '../components/Modal';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { ProductIllustration } from '../components/Illustrations';
import { StatusBadge } from '../components/StatusBadge';
import { compressImageFile } from '../services/image';
import { formatINR, slugify } from '../utils/format';
import type { Product, ProductCategory, ProductVariant } from '../types';

interface FormState {
  id?: string;
  name: string;
  category: ProductCategory;
  illustrationKey: Product['illustrationKey'];
  shortTagline: string;
  description: string;
  price: number;
  offerPrice: number;
  bookingAmount: number;
  warrantyMonths: number;
  gstRate: number;
  hsnCode: string;
  published: boolean;
  featured: boolean;
  images: string[];
  rangeKm: number;
  topSpeedKmph: number;
  batteryCapacity: string;
  chargingTimeHours: number;
  weightKg: number;
  variants: ProductVariant[];
}

function emptyForm(): FormState {
  return {
    name: '',
    category: 'scooter',
    illustrationKey: 'sigma-volt',
    shortTagline: '',
    description: '',
    price: 89900,
    offerPrice: 82900,
    bookingAmount: 2999,
    warrantyMonths: 36,
    gstRate: 5,
    hsnCode: '87116020',
    published: true,
    featured: true,
    images: [],
    rangeKm: 100,
    topSpeedKmph: 60,
    batteryCapacity: '60V 40Ah (2.40 kWh)',
    chargingTimeHours: 4,
    weightKg: 95,
    variants: [
      { id: `var-${Date.now()}`, name: 'Deep Navy', colorHex: '#0B1B3A', sku: 'EVS-NEW-NVY', stockQty: 10, lowStockThreshold: 3, priceDelta: 0 },
    ],
  };
}

export const ProductsAdminPage: React.FC = () => {
  const products = useAppStore((s) => s.products);
  const addProduct = useAppStore((s) => s.addProduct);
  const updateProduct = useAppStore((s) => s.updateProduct);
  const deleteProduct = useAppStore((s) => s.deleteProduct);
  const toggleProductPublished = useAppStore((s) => s.toggleProductPublished);
  const pushToast = useAppStore((s) => s.pushToast);

  const [catFilter, setCatFilter] = useState<'all' | ProductCategory>('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<FormState>(emptyForm());
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);
  const [uploading, setUploading] = useState(false);

  const visible = products.filter((p) => catFilter === 'all' || p.category === catFilter);

  const openCreate = () => {
    setForm(emptyForm());
    setModalOpen(true);
  };

  const openEdit = (p: Product) => {
    setForm({
      id: p.id,
      name: p.name,
      category: p.category,
      illustrationKey: p.illustrationKey,
      shortTagline: p.shortTagline,
      description: p.description,
      price: p.price,
      offerPrice: p.offerPrice,
      bookingAmount: p.bookingAmount,
      warrantyMonths: p.warrantyMonths,
      gstRate: p.gstRate,
      hsnCode: p.hsnCode,
      published: p.published,
      featured: p.featured,
      images: [...p.images],
      rangeKm: p.specs.rangeKm || 0,
      topSpeedKmph: p.specs.topSpeedKmph || 0,
      batteryCapacity: p.specs.batteryCapacity,
      chargingTimeHours: p.specs.chargingTimeHours,
      weightKg: p.specs.weightKg,
      variants: structuredClone(p.variants),
    });
    setModalOpen(true);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setUploading(true);
      const dataUrl = await compressImageFile(file, 800, 600, 0.72);
      setForm((f) => ({ ...f, images: [dataUrl, ...f.images].slice(0, 4) }));
      pushToast({ type: 'success', title: 'Image compressed & added' });
    } catch {
      pushToast({ type: 'error', title: 'Could not process image' });
    } finally {
      setUploading(false);
    }
  };

  const saveForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    const payload = {
      slug: form.id
        ? products.find((p) => p.id === form.id)?.slug || slugify(form.name)
        : slugify(form.name) + '-' + Date.now().toString().slice(-3),
      name: form.name.trim(),
      category: form.category,
      illustrationKey: form.illustrationKey,
      shortTagline: form.shortTagline.trim() || 'Electric mobility by EV SIGMA',
      description: form.description.trim() || form.shortTagline.trim(),
      price: Number(form.price),
      offerPrice: Number(form.offerPrice),
      bookingAmount: Number(form.bookingAmount),
      warrantyMonths: Number(form.warrantyMonths),
      gstRate: Number(form.gstRate),
      hsnCode: form.hsnCode.trim(),
      featured: form.featured,
      published: form.published,
      images: form.images,
      variants: form.variants.length ? form.variants : emptyForm().variants,
      specs: {
        rangeKm: form.rangeKm || undefined,
        topSpeedKmph: form.category === 'scooter' ? form.topSpeedKmph || undefined : undefined,
        batteryCapacity: form.batteryCapacity,
        chargingTimeHours: Number(form.chargingTimeHours),
        weightKg: Number(form.weightKg),
      },
      highlights: form.id
        ? products.find((p) => p.id === form.id)?.highlights || ['Smart BMS protection', 'Digital warranty certificate']
        : ['Smart BMS protection', 'Digital warranty certificate'],
    };

    if (form.id) {
      updateProduct(form.id, payload);
      pushToast({ type: 'success', title: 'Product updated', description: 'Reflected immediately on website & customer app.' });
    } else {
      addProduct(payload);
      pushToast({ type: 'success', title: 'Product created', description: 'Published to website & customer app.' });
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-navy">Products Catalog</h1>
          <p className="text-sm text-slate-600">Changes to prices, offers, images, or publish status update the Website and App instantly.</p>
        </div>
        <button type="button" onClick={openCreate} className="btn-primary">
          <Plus className="h-4 w-4" />
          Add Product
        </button>
      </div>

      <div className="flex gap-2">
        {(['all', 'scooter', 'battery'] as const).map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setCatFilter(c)}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold ${
              catFilter === c ? 'bg-navy text-white' : 'bg-white text-slate-600 border border-slate-200'
            }`}
          >
            {c === 'all' ? `All (${products.length})` : c === 'scooter' ? 'Scooters' : 'Batteries'}
          </button>
        ))}
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto thin-scroll">
          <table className="w-full min-w-[780px] divide-y divide-slate-200">
            <thead className="bg-slate-50">
              <tr>
                <th className="table-th">Product</th>
                <th className="table-th">Category</th>
                <th className="table-th">MRP</th>
                <th className="table-th">Offer Price</th>
                <th className="table-th">Total Stock</th>
                <th className="table-th">Warranty</th>
                <th className="table-th">Status</th>
                <th className="table-th text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {visible.map((p) => {
                const totalStock = p.variants.reduce((acc, v) => acc + v.stockQty, 0);
                return (
                  <tr key={p.id} className="hover:bg-slate-50/70">
                    <td className="table-td">
                      <div className="flex items-center gap-3">
                        <div className="h-12 w-16 shrink-0 rounded-lg bg-slate-50 p-1 border border-slate-200/70">
                          <ProductIllustration
                            illustrationKey={p.illustrationKey}
                            accentHex={p.variants[0]?.colorHex || '#22C55E'}
                            customImageUrl={p.images[0]}
                          />
                        </div>
                        <div>
                          <p className="font-semibold text-navy">{p.name}</p>
                          <p className="text-xs text-slate-500">{p.variants.length} variants · {p.gstRate}% GST</p>
                        </div>
                      </div>
                    </td>
                    <td className="table-td capitalize">{p.category}</td>
                    <td className="table-td tnum text-slate-500">{formatINR(p.price)}</td>
                    <td className="table-td tnum font-semibold text-navy">{formatINR(p.offerPrice)}</td>
                    <td className="table-td tnum font-semibold">{totalStock}</td>
                    <td className="table-td">{p.warrantyMonths} mo</td>
                    <td className="table-td">
                      <StatusBadge status={p.published ? 'Published' : 'Draft'} />
                    </td>
                    <td className="table-td text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => toggleProductPublished(p.id)}
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-navy"
                          title={p.published ? 'Unpublish' : 'Publish'}
                        >
                          {p.published ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                        <button
                          type="button"
                          onClick={() => openEdit(p)}
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-navy"
                          title="Edit product"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(p)}
                          className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-50"
                          title="Delete product"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={form.id ? `Edit ${form.name}` : 'Add New Product'}
        subtitle="Changes sync instantly with the public website and customer app."
        size="xl"
      >
        <form onSubmit={saveForm} className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="label">Product Name *</label>
              <input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="input"
                required
              />
            </div>
            <div>
              <label className="label">Category</label>
              <select
                value={form.category}
                onChange={(e) => {
                  const category = e.target.value as ProductCategory;
                  setForm({
                    ...form,
                    category,
                    gstRate: category === 'scooter' ? 5 : 18,
                    illustrationKey: category === 'scooter' ? 'sigma-volt' : 'bat-60-30',
                  });
                }}
                className="input"
              >
                <option value="scooter">Electric Scooter</option>
                <option value="battery">Lithium Battery</option>
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label">Short Tagline</label>
              <input
                value={form.shortTagline}
                onChange={(e) => setForm({ ...form, shortTagline: e.target.value })}
                className="input"
              />
            </div>
            <div>
              <label className="label">Illustration Template</label>
              <select
                value={form.illustrationKey}
                onChange={(e) => setForm({ ...form, illustrationKey: e.target.value as Product['illustrationKey'] })}
                className="input"
              >
                <option value="sigma-volt">Scooter — Volt</option>
                <option value="sigma-sprint">Scooter — Sprint</option>
                <option value="sigma-city">Scooter — City</option>
                <option value="sigma-cargo">Scooter — Cargo</option>
                <option value="bat-48-30">Battery — 48V 30Ah</option>
                <option value="bat-60-30">Battery — 60V 30Ah</option>
                <option value="bat-60-40">Battery — 60V 40Ah</option>
                <option value="bat-72-40">Battery — 72V 40Ah</option>
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-4">
            <div>
              <label className="label">MRP (₹)</label>
              <input type="number" value={form.price} onChange={(e) => setForm({ ...form, price: Number(e.target.value) })} className="input" required />
            </div>
            <div>
              <label className="label">Offer Price (₹)</label>
              <input type="number" value={form.offerPrice} onChange={(e) => setForm({ ...form, offerPrice: Number(e.target.value) })} className="input" required />
            </div>
            <div>
              <label className="label">Booking Deposit (₹)</label>
              <input type="number" value={form.bookingAmount} onChange={(e) => setForm({ ...form, bookingAmount: Number(e.target.value) })} className="input" />
            </div>
            <div>
              <label className="label">Warranty (Months)</label>
              <input type="number" value={form.warrantyMonths} onChange={(e) => setForm({ ...form, warrantyMonths: Number(e.target.value) })} className="input" />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-4">
            <div>
              <label className="label">Range (km)</label>
              <input type="number" value={form.rangeKm} onChange={(e) => setForm({ ...form, rangeKm: Number(e.target.value) })} className="input" />
            </div>
            <div>
              <label className="label">Battery Capacity</label>
              <input value={form.batteryCapacity} onChange={(e) => setForm({ ...form, batteryCapacity: e.target.value })} className="input" />
            </div>
            <div>
              <label className="label">Charge Time (hrs)</label>
              <input type="number" step="0.5" value={form.chargingTimeHours} onChange={(e) => setForm({ ...form, chargingTimeHours: Number(e.target.value) })} className="input" />
            </div>
            <div>
              <label className="label">GST Rate (%)</label>
              <input type="number" value={form.gstRate} onChange={(e) => setForm({ ...form, gstRate: Number(e.target.value) })} className="input" />
            </div>
          </div>

          {/* Custom Image Upload */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-xs font-semibold text-navy">Custom Product Photos (Optional)</p>
                <p className="text-[11px] text-slate-500">Auto-compressed before saving. SVG studio illustration stays as fallback.</p>
              </div>
              <label className="btn-outline cursor-pointer py-1.5 px-3 text-xs">
                <Upload className="h-3.5 w-3.5" />
                {uploading ? 'Compressing...' : 'Upload Image'}
                <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
              </label>
            </div>
            {form.images.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {form.images.map((src, i) => (
                  <div key={i} className="relative h-16 w-20 rounded-lg border border-slate-200 bg-white overflow-hidden">
                    <img src={src} alt="Upload preview" className="h-full w-full object-cover" />
                    <button
                      type="button"
                      onClick={() => setForm((f) => ({ ...f, images: f.images.filter((_, idx) => idx !== i) }))}
                      className="absolute right-0.5 top-0.5 rounded-full bg-navy/80 p-0.5 text-white"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Variants Editor */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <p className="text-xs font-semibold text-navy">Variants / Colours</p>
              <button
                type="button"
                onClick={() =>
                  setForm((f) => ({
                    ...f,
                    variants: [
                      ...f.variants,
                      {
                        id: `var-${Date.now()}`,
                        name: 'New Variant',
                        colorHex: '#06B6D4',
                        sku: `EVS-SKU-${f.variants.length + 1}`,
                        stockQty: 5,
                        lowStockThreshold: 3,
                        priceDelta: 0,
                      },
                    ],
                  }))
                }
                className="text-xs font-semibold text-volt-700 hover:underline"
              >
                + Add Variant
              </button>
            </div>
            <div className="space-y-2">
              {form.variants.map((v, idx) => (
                <div key={v.id} className="grid grid-cols-12 items-center gap-2 rounded-xl border border-slate-200 p-2.5">
                  <input
                    type="color"
                    value={v.colorHex}
                    onChange={(e) => {
                      const next = [...form.variants];
                      next[idx] = { ...v, colorHex: e.target.value };
                      setForm({ ...form, variants: next });
                    }}
                    className="col-span-1 h-8 w-8 cursor-pointer rounded border-0 bg-transparent p-0"
                  />
                  <input
                    value={v.name}
                    placeholder="Name"
                    onChange={(e) => {
                      const next = [...form.variants];
                      next[idx] = { ...v, name: e.target.value };
                      setForm({ ...form, variants: next });
                    }}
                    className="input col-span-4 py-1.5 text-xs"
                  />
                  <input
                    value={v.sku}
                    placeholder="SKU"
                    onChange={(e) => {
                      const next = [...form.variants];
                      next[idx] = { ...v, sku: e.target.value };
                      setForm({ ...form, variants: next });
                    }}
                    className="input col-span-3 py-1.5 text-xs"
                  />
                  <input
                    type="number"
                    value={v.stockQty}
                    title="Stock qty"
                    onChange={(e) => {
                      const next = [...form.variants];
                      next[idx] = { ...v, stockQty: Number(e.target.value) };
                      setForm({ ...form, variants: next });
                    }}
                    className="input col-span-2 py-1.5 text-xs"
                  />
                  <input
                    type="number"
                    value={v.priceDelta}
                    title="Price delta"
                    onChange={(e) => {
                      const next = [...form.variants];
                      next[idx] = { ...v, priceDelta: Number(e.target.value) };
                      setForm({ ...form, variants: next });
                    }}
                    className="input col-span-1 py-1.5 text-xs px-1.5"
                  />
                  <button
                    type="button"
                    disabled={form.variants.length <= 1}
                    onClick={() => setForm((f) => ({ ...f, variants: f.variants.filter((_, i) => i !== idx) }))}
                    className="col-span-1 text-center text-rose-500 disabled:opacity-30"
                  >
                    <Trash2 className="mx-auto h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-slate-200 pt-4">
            <label className="inline-flex items-center gap-2 text-sm font-medium text-navy">
              <input
                type="checkbox"
                checked={form.published}
                onChange={(e) => setForm({ ...form, published: e.target.checked })}
                className="h-4 w-4 rounded accent-volt"
              />
              Published on Website &amp; App
            </label>
            <div className="flex gap-2">
              <button type="button" onClick={() => setModalOpen(false)} className="btn-outline">Cancel</button>
              <button type="submit" className="btn-primary">Save Product</button>
            </div>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        danger
        title="Delete product?"
        description={`Remove "${deleteTarget?.name}" from the catalog? Existing bookings keep their snapshot details.`}
        confirmLabel="Delete"
        onConfirm={() => {
          if (deleteTarget) {
            deleteProduct(deleteTarget.id);
            pushToast({ type: 'info', title: 'Product deleted' });
          }
        }}
      />
    </div>
  );
};
