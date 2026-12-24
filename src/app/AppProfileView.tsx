import React, { useState } from 'react';
import { LogOut, MapPin, Download, Plus, Trash2, Save } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { downloadReceiptPDF } from '../services/pdf';
import { formatDate, formatINR } from '../utils/format';
import type { Customer } from '../types';

export const AppProfileView: React.FC<{ customer: Customer }> = ({ customer }) => {
  const allBookings = useAppStore((s) => s.bookings);
  const allPayments = useAppStore((s) => s.payments);
  const bookings = React.useMemo(() => allBookings.filter((b) => b.customerId === customer.id), [allBookings, customer.id]);
  const payments = React.useMemo(() => allPayments.filter((p) => p.customerId === customer.id), [allPayments, customer.id]);
  const settings = useAppStore((s) => s.settings);
  const updateCustomerProfile = useAppStore((s) => s.updateCustomerProfile);
  const addCustomerAddress = useAppStore((s) => s.addCustomerAddress);
  const deleteCustomerAddress = useAppStore((s) => s.deleteCustomerAddress);
  const customerLogout = useAppStore((s) => s.customerLogout);
  const pushToast = useAppStore((s) => s.pushToast);

  const [name, setName] = useState(customer.name);
  const [email, setEmail] = useState(customer.email);
  const [city, setCity] = useState(customer.city);
  const [newAddr, setNewAddr] = useState('');

  return (
    <div className="space-y-4">
      <div className="card p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-navy text-sm font-bold text-volt">
            {customer.name.slice(0, 2).toUpperCase()}
          </span>
          <div>
            <p className="font-display text-sm font-bold text-navy">{customer.name}</p>
            <p className="text-xs text-slate-500">+91 {customer.phone}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={customerLogout}
          className="rounded-xl border border-slate-200 p-2 text-slate-500 hover:bg-slate-50 hover:text-rose-600"
          title="Sign out"
        >
          <LogOut className="h-4 w-4" />
        </button>
      </div>

      {/* Edit Profile */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          updateCustomerProfile(customer.id, { name, email, city });
          pushToast({ type: 'success', title: 'Profile saved' });
        }}
        className="card p-4 space-y-2.5"
      >
        <p className="text-xs font-bold text-navy">Edit Profile</p>
        <input value={name} onChange={(e) => setName(e.target.value)} className="input py-2 text-xs" placeholder="Full name" />
        <input value={email} onChange={(e) => setEmail(e.target.value)} className="input py-2 text-xs" placeholder="Email" />
        <input value={city} onChange={(e) => setCity(e.target.value)} className="input py-2 text-xs" placeholder="City" />
        <button type="submit" className="btn-navy w-full py-2 text-xs">
          <Save className="h-3.5 w-3.5" /> Save Profile
        </button>
      </form>

      {/* Saved Addresses */}
      <div className="card p-4 space-y-2.5">
        <p className="text-xs font-bold text-navy flex items-center gap-1.5">
          <MapPin className="h-3.5 w-3.5 text-volt-600" /> Saved Addresses
        </p>
        <div className="space-y-2">
          {customer.addresses.map((a) => (
            <div key={a.id} className="flex items-start justify-between gap-2 rounded-xl bg-surface p-2.5 text-[11px]">
              <div>
                <p className="font-semibold text-navy">{a.label}</p>
                <p className="text-slate-600">{a.line1}, {a.city} - {a.pincode}</p>
              </div>
              <button
                type="button"
                onClick={() => deleteCustomerAddress(customer.id, a.id)}
                className="text-slate-400 hover:text-rose-500"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
        <div className="flex gap-1.5">
          <input
            value={newAddr}
            onChange={(e) => setNewAddr(e.target.value)}
            placeholder="Add new address..."
            className="input flex-1 py-1.5 text-xs"
          />
          <button
            type="button"
            onClick={() => {
              if (!newAddr.trim()) return;
              addCustomerAddress(customer.id, {
                label: 'Saved',
                line1: newAddr.trim(),
                city: customer.city,
                state: customer.state,
                pincode: customer.pincode,
              });
              setNewAddr('');
              pushToast({ type: 'success', title: 'Address added' });
            }}
            className="btn-outline px-2.5 py-1.5 text-xs"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Payment Receipts */}
      <div className="card p-4 space-y-2.5">
        <p className="text-xs font-bold text-navy">Payment History ({payments.length})</p>
        {payments.length === 0 && <p className="text-xs text-slate-500">No payments yet.</p>}
        <div className="space-y-2">
          {payments.slice(0, 8).map((p) => {
            const bk = bookings.find((b) => b.id === p.bookingId);
            return (
              <div key={p.id} className="flex items-center justify-between rounded-xl bg-surface px-3 py-2 text-[11px]">
                <div>
                  <p className="font-semibold text-navy">{p.receiptNo} · {p.type}</p>
                  <p className="text-slate-500">{formatDate(p.createdAt)} · {p.mode}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="tnum font-bold text-navy">{formatINR(p.amount)}</span>
                  <button
                    type="button"
                    onClick={() => downloadReceiptPDF(p, bk, settings)}
                    className="rounded-lg bg-white border border-slate-200 p-1 text-navy"
                    title="Download Receipt PDF"
                  >
                    <Download className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
