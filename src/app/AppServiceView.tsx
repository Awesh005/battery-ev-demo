import React, { useState } from 'react';
import { Plus, Phone, MessageCircle, Camera, X } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { StatusBadge } from '../components/StatusBadge';
import { compressImageFile } from '../services/image';
import { formatDateTime, whatsappUrl } from '../utils/format';
import type { Customer, ServicePriority } from '../types';

const ISSUE_TYPES = [
  'Charger not cutting off',
  'Range drop / battery drain',
  'Brake noise or adjustment',
  'BMS warning beep',
  'Headlight / electrical issue',
  'Periodic maintenance',
];

export const AppServiceView: React.FC<{ customer: Customer }> = ({ customer }) => {
  const products = useAppStore((s) => s.products);
  const allRequests = useAppStore((s) => s.serviceRequests);
  const requests = React.useMemo(() => allRequests.filter((r) => r.customerId === customer.id), [allRequests, customer.id]);
  const showroom = useAppStore((s) => s.cms.showroom);
  const createServiceRequest = useAppStore((s) => s.createServiceRequest);
  const pushToast = useAppStore((s) => s.pushToast);

  const [showForm, setShowForm] = useState(false);
  const [productId, setProductId] = useState(products[0]?.id || '');
  const [serialNumber, setSerialNumber] = useState('EVSS260123');
  const [issueType, setIssueType] = useState(ISSUE_TYPES[0]);
  const [priority, setPriority] = useState<ServicePriority>('Medium');
  const [description, setDescription] = useState('');
  const [photos, setPhotos] = useState<string[]>([]);

  const handlePhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const url = await compressImageFile(file, 640, 480, 0.7);
      setPhotos((p) => [...p, url].slice(0, 3));
    } catch {
      pushToast({ type: 'error', title: 'Could not attach photo' });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (description.trim().length < 10) {
      pushToast({ type: 'error', title: 'Add issue description (min 10 chars)' });
      return;
    }
    const req = createServiceRequest({
      customerId: customer.id,
      productId,
      serialNumber,
      issueType,
      description,
      priority,
      photos,
    });
    pushToast({
      type: 'success',
      title: `Ticket ${req.id} raised`,
      description: 'Assign and resolve it inside Admin → Service Desk.',
    });
    setDescription('');
    setPhotos([]);
    setShowForm(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-base font-bold text-navy">Service &amp; Support</h2>
        <button
          type="button"
          onClick={() => setShowForm((s) => !s)}
          className="inline-flex items-center gap-1 rounded-xl bg-volt px-3 py-1.5 text-xs font-semibold text-navy"
        >
          <Plus className="h-3.5 w-3.5" />
          {showForm ? 'Close' : 'New Ticket'}
        </button>
      </div>

      {/* Call / WhatsApp Help Desk */}
      <div className="grid grid-cols-2 gap-2.5">
        <a
          href={`tel:${showroom.phone.replace(/\s/g, '')}`}
          className="card flex items-center justify-center gap-1.5 py-2.5 text-xs font-semibold text-navy hover:border-navy/40"
        >
          <Phone className="h-3.5 w-3.5 text-volt-600" />
          Call Help Desk
        </a>
        <a
          href={whatsappUrl(showroom.whatsapp, `Hi EV SIGMA Service, I need help (${customer.name}, ${customer.phone}).`)}
          target="_blank"
          rel="noreferrer"
          className="card flex items-center justify-center gap-1.5 py-2.5 text-xs font-semibold text-volt-700 hover:border-volt/50"
        >
          <MessageCircle className="h-3.5 w-3.5" />
          WhatsApp
        </a>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="card p-4 space-y-3 border-pulse/40 bg-pulse-50/40">
          <p className="text-xs font-bold text-navy">Raise Service Request</p>
          <div>
            <label className="label">Product</label>
            <select value={productId} onChange={(e) => setProductId(e.target.value)} className="input py-2 text-xs">
              {products.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="label">Serial Number</label>
              <input value={serialNumber} onChange={(e) => setSerialNumber(e.target.value)} className="input py-2 text-xs font-mono" required />
            </div>
            <div>
              <label className="label">Priority</label>
              <select value={priority} onChange={(e) => setPriority(e.target.value as ServicePriority)} className="input py-2 text-xs">
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>
            </div>
          </div>
          <div>
            <label className="label">Issue Category</label>
            <select value={issueType} onChange={(e) => setIssueType(e.target.value)} className="input py-2 text-xs">
              {ISSUE_TYPES.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Describe the issue *</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Explain what happened and when..."
              className="input py-2 text-xs"
              required
            />
          </div>
          <div>
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-navy">
              <Camera className="h-3.5 w-3.5" />
              Attach Photo ({photos.length}/3)
              <input type="file" accept="image/*" onChange={handlePhoto} className="hidden" />
            </label>
            {photos.length > 0 && (
              <div className="mt-2 flex gap-2">
                {photos.map((src, i) => (
                  <div key={i} className="relative h-14 w-16 rounded-lg overflow-hidden border border-slate-200">
                    <img src={src} alt="Ticket attachment" className="h-full w-full object-cover" />
                    <button
                      type="button"
                      onClick={() => setPhotos((p) => p.filter((_, idx) => idx !== i))}
                      className="absolute right-0.5 top-0.5 rounded-full bg-navy/80 p-0.5 text-white"
                    >
                      <X className="h-2.5 w-2.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
          <button type="submit" className="btn-navy w-full py-2.5 text-xs">Submit Service Ticket</button>
        </form>
      )}

      {/* Tickets + live timeline */}
      <div className="space-y-3">
        {requests.length === 0 && (
          <div className="card p-5 text-center text-xs text-slate-500">
            No service requests yet. Tap <strong>New Ticket</strong> if you need help.
          </div>
        )}
        {requests.map((sr) => (
          <div key={sr.id} className="card p-3.5 space-y-2.5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-xs font-bold text-navy">{sr.id} · {sr.issueType}</p>
                <p className="text-[11px] text-slate-500">{sr.productName} · {sr.assignedTo || 'Unassigned'}</p>
              </div>
              <StatusBadge status={sr.status} />
            </div>

            {sr.photos.length > 0 && (
              <div className="flex gap-1.5">
                {sr.photos.map((src, i) => (
                  <img key={i} src={src} alt="Issue" className="h-12 w-14 rounded-lg object-cover border border-slate-200" />
                ))}
              </div>
            )}

            <ol className="space-y-1.5 border-l-2 border-slate-200 pl-3 pt-1">
              {sr.timeline.map((t, i) => (
                <li key={i} className="relative text-[11px]">
                  <span className="absolute -left-[17px] top-1 h-2 w-2 rounded-full bg-volt ring-2 ring-white" />
                  <p className="font-semibold text-navy">{t.status}: <span className="font-normal text-slate-600">{t.remark}</span></p>
                  <p className="text-[10px] text-slate-400">{formatDateTime(t.at)}</p>
                </li>
              ))}
            </ol>
          </div>
        ))}
      </div>
    </div>
  );
};
