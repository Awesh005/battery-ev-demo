import React, { useState } from 'react';
import { Save, RotateCcw, Upload, ShieldAlert } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { compressImageFile } from '../services/image';

export const SettingsAdminPage: React.FC = () => {
  const settings = useAppStore((s) => s.settings);
  const staff = useAppStore((s) => s.staff);
  const updateSettings = useAppStore((s) => s.updateSettings);
  const toggleStaffActive = useAppStore((s) => s.toggleStaffActive);
  const resetDemoData = useAppStore((s) => s.resetDemoData);
  const pushToast = useAppStore((s) => s.pushToast);

  const [draft, setDraft] = useState(settings);
  const [confirmReset, setConfirmReset] = useState(false);

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageFile(file, 240, 240, 0.85);
      setDraft((d) => ({ ...d, logoUrl: dataUrl }));
      updateSettings({ logoUrl: dataUrl });
      pushToast({ type: 'success', title: 'Logo updated across platform' });
    } catch {
      pushToast({ type: 'error', title: 'Could not upload logo' });
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="font-display text-2xl font-bold text-navy">Platform Settings</h1>
        <p className="text-sm text-slate-600">Company identity, GST invoicing defaults, SEO metadata, demo roles, and reset controls.</p>
      </div>

      {/* Company & GST */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          updateSettings(draft);
          pushToast({ type: 'success', title: 'Settings saved' });
        }}
        className="card p-6 space-y-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-3">
            {draft.logoUrl && (
              <img src={draft.logoUrl} alt="Logo" className="h-12 w-12 rounded-xl border border-slate-200 object-contain bg-white p-1" />
            )}
            <div>
              <h2 className="font-display text-base font-semibold text-navy">Company &amp; Tax Details</h2>
              <p className="text-xs text-slate-500">Printed on PDF invoices, receipts, and warranty certificates.</p>
            </div>
          </div>
          <label className="btn-outline cursor-pointer py-1.5 px-3 text-xs">
            <Upload className="h-3.5 w-3.5" /> Upload Logo
            <input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
          </label>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div><label className="label">Brand Name</label><input value={draft.companyName} onChange={(e) => setDraft({ ...draft, companyName: e.target.value })} className="input" /></div>
          <div><label className="label">Legal Name</label><input value={draft.legalName} onChange={(e) => setDraft({ ...draft, legalName: e.target.value })} className="input" /></div>
          <div><label className="label">GSTIN (Sample)</label><input value={draft.gstin} onChange={(e) => setDraft({ ...draft, gstin: e.target.value })} className="input font-mono" /></div>
          <div><label className="label">Support Phone</label><input value={draft.supportPhone} onChange={(e) => setDraft({ ...draft, supportPhone: e.target.value })} className="input" /></div>
          <div><label className="label">Default Scooter GST (%)</label><input type="number" value={draft.defaultGstScooter} onChange={(e) => setDraft({ ...draft, defaultGstScooter: Number(e.target.value) })} className="input" /></div>
          <div><label className="label">Default Battery GST (%)</label><input type="number" value={draft.defaultGstBattery} onChange={(e) => setDraft({ ...draft, defaultGstBattery: Number(e.target.value) })} className="input" /></div>
          <div className="sm:col-span-2"><label className="label">SEO Default Title</label><input value={draft.seoTitle} onChange={(e) => setDraft({ ...draft, seoTitle: e.target.value })} className="input" /></div>
          <div className="sm:col-span-2"><label className="label">SEO Default Description</label><textarea rows={2} value={draft.seoDescription} onChange={(e) => setDraft({ ...draft, seoDescription: e.target.value })} className="input" /></div>
        </div>

        <button type="submit" className="btn-primary">
          <Save className="h-4 w-4" /> Save Settings
        </button>
      </form>

      {/* Roles & Staff */}
      <div className="card p-6 space-y-4">
        <h2 className="font-display text-base font-semibold text-navy">Demo Staff Accounts &amp; Roles</h2>
        <div className="flex items-start gap-2 rounded-xl bg-amber-50 border border-amber-200 p-3 text-xs text-amber-900">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
          <p>Demo accounts use plaintext password <code className="font-semibold">demo123</code> locally. Production needs server-side password hashing and authorization middleware.</p>
        </div>
        <div className="divide-y divide-slate-100">
          {staff.map((u) => (
            <div key={u.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
              <div>
                <p className="font-semibold text-navy">{u.name} <span className="text-xs font-normal text-slate-500">({u.roleLabel})</span></p>
                <p className="text-xs text-slate-500">{u.email} · {u.phone}</p>
              </div>
              <button
                type="button"
                disabled={u.role === 'super_admin'}
                onClick={() => toggleStaffActive(u.id)}
                className={`rounded-full px-3 py-1 text-xs font-semibold disabled:opacity-50 ${
                  u.active ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'
                }`}
              >
                {u.active ? 'Active' : 'Disabled'}
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Reset Demo Data */}
      <div className="card border-rose-200 bg-rose-50/40 p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-base font-semibold text-rose-900">Reset Demo Data</h2>
          <p className="text-xs text-rose-700">Restore all 8 products, 25 customers, 40 bookings, 20 enquiries, 15 warranties, 12 service tickets, and CMS back to seed defaults.</p>
        </div>
        <button type="button" onClick={() => setConfirmReset(true)} className="btn-danger">
          <RotateCcw className="h-4 w-4" />
          Reset demo data
        </button>
      </div>

      <ConfirmDialog
        open={confirmReset}
        onClose={() => setConfirmReset(false)}
        danger
        title="Reset all demo data?"
        description="This replaces your local edits, bookings, warranties, and tickets with the initial sample dataset."
        confirmLabel="Yes, Reset Everything"
        onConfirm={resetDemoData}
      />
    </div>
  );
};
