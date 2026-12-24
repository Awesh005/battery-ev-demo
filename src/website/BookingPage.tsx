import React, { useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  CheckCircle2,
  XCircle,
  Download,
  ArrowLeft,
  ArrowRight,
  ShieldAlert,
  Smartphone,
} from 'lucide-react';
import type { z } from 'zod';
import { useAppStore } from '../store/useAppStore';
import { ProductIllustration } from '../components/Illustrations';
import { SeoHead } from '../components/SeoHead';
import { EmptyState } from '../components/EmptyState';
import { cn, computeGstBreakdown, formatDateTime, formatINR } from '../utils/format';
import { bookingCustomerSchema } from '../utils/validation';
import { downloadInvoicePDF, downloadReceiptPDF } from '../services/pdf';
import type { Booking, Payment, PaymentMode } from '../types';

type CustomerFormValues = z.infer<typeof bookingCustomerSchema>;

const STEPS = ['Variant & Qty', 'Delivery Details', 'Demo Payment', 'Confirmation'];

export const BookingPage: React.FC = () => {
  const { slug } = useParams();
  const [params] = useSearchParams();
  const products = useAppStore((s) => s.products);
  const settings = useAppStore((s) => s.settings);
  const createBooking = useAppStore((s) => s.createBooking);
  const pushToast = useAppStore((s) => s.pushToast);

  const product = products.find((p) => p.slug === slug) || products.find((p) => p.published);
  const initialVariantId = params.get('variant') || product?.variants[0]?.id || '';

  const [step, setStep] = useState(0);
  const [variantId, setVariantId] = useState(initialVariantId);
  const [quantity, setQuantity] = useState(1);
  const [bookingOption, setBookingOption] = useState<'full' | 'advance'>('advance');
  const [paymentMode, setPaymentMode] = useState<PaymentMode>('UPI (Demo)');
  const [customerData, setCustomerData] = useState<CustomerFormValues | null>(null);
  const [paymentFailureMsg, setPaymentFailureMsg] = useState<string | null>(null);
  const [confirmedResult, setConfirmedResult] = useState<{ booking: Booking; payment: Payment } | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CustomerFormValues>({
    resolver: zodResolver(bookingCustomerSchema),
    defaultValues: {
      customerName: '',
      customerPhone: '',
      customerEmail: '',
      deliveryAddress: '',
      deliveryCity: 'Pune',
      deliveryState: 'Maharashtra',
      deliveryPincode: '411038',
      notes: '',
    },
  });

  const variant = useMemo(
    () => product?.variants.find((v) => v.id === variantId) || product?.variants[0],
    [product, variantId],
  );

  if (!product || !variant) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <EmptyState
          title="No product selected"
          description="Choose a scooter or battery from the catalog before booking."
          action={<Link to="/products" className="btn-primary">Browse Products</Link>}
        />
      </div>
    );
  }

  const unitPrice = product.offerPrice + variant.priceDelta;
  const grossTotal = unitPrice * quantity;
  const { subtotal, gstAmount, totalAmount } = computeGstBreakdown(grossTotal, product.gstRate);
  const payableNow = bookingOption === 'full' ? totalAmount : Math.min(totalAmount, product.bookingAmount * quantity);
  const balanceLater = Math.max(0, totalAmount - payableNow);
  const maxQty = Math.max(1, Math.min(variant.stockQty, 10));

  const onDeliverySubmit = (data: CustomerFormValues) => {
    setCustomerData(data);
    setPaymentFailureMsg(null);
    setStep(2);
  };

  const handleDemoPayment = (outcome: 'success' | 'fail') => {
    if (!customerData) return;
    if (outcome === 'fail') {
      setPaymentFailureMsg(
        'Simulated payment declined (Demo mode). No booking was created and no stock was deducted. You can retry with Simulate Success.',
      );
      pushToast({
        type: 'error',
        title: 'Demo payment failed',
        description: 'Simulated decline — safe to retry.',
      });
      return;
    }

    const res = createBooking({
      ...customerData,
      productId: product.id,
      variantId: variant.id,
      quantity,
      bookingOption,
      paymentMode,
      source: 'website',
    });
    setConfirmedResult({ booking: res.booking, payment: res.payment });
    setPaymentFailureMsg(null);
    setStep(3);
    pushToast({
      type: 'success',
      title: `Booking ${res.booking.id} confirmed!`,
      description: 'Synced instantly to Admin Bookings, Payments, Customers & Stock.',
    });
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <SeoHead
        title={`Book ${product.name} — EV SIGMA`}
        description={`Complete your demo booking for ${product.name} with instant receipt and GST invoice PDF.`}
      />

      <Link
        to={`/products/${product.slug}`}
        className="mb-5 inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-navy"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to {product.name}
      </Link>

      <h1 className="font-display text-2xl font-bold text-navy sm:text-3xl">Book {product.name}</h1>
      <p className="mt-1 text-sm text-slate-600">
        Demo booking flow — no real card, bank, or UPI details are requested.
      </p>

      {/* Progress stepper */}
      <ol className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {STEPS.map((label, i) => {
          const done = i < step;
          const active = i === step;
          return (
            <li
              key={label}
              className={cn(
                'flex items-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-semibold',
                active
                  ? 'border-navy bg-navy text-white'
                  : done
                    ? 'border-volt/50 bg-volt-50 text-volt-800'
                    : 'border-slate-200 bg-white text-slate-500',
              )}
            >
              <span
                className={cn(
                  'inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px]',
                  active ? 'bg-volt text-navy' : done ? 'bg-volt text-navy' : 'bg-slate-200 text-slate-600',
                )}
              >
                {done ? '✓' : i + 1}
              </span>
              <span className="truncate">{label}</span>
            </li>
          );
        })}
      </ol>

      <div className="mt-7 grid gap-6 lg:grid-cols-12">
        {/* Main Step Area */}
        <div className="lg:col-span-8">
          {step === 0 && (
            <div className="card p-6 space-y-6">
              <div>
                <h2 className="font-display text-lg font-semibold text-navy">1. Choose variant &amp; quantity</h2>
                <div className="mt-4 grid gap-3 sm:grid-cols-3">
                  {product.variants.map((v) => {
                    const out = v.stockQty <= 0;
                    return (
                      <button
                        key={v.id}
                        type="button"
                        disabled={out}
                        onClick={() => {
                          setVariantId(v.id);
                          setQuantity(1);
                        }}
                        className={cn(
                          'flex items-center gap-3 rounded-xl border p-3 text-left transition-all disabled:cursor-not-allowed disabled:opacity-45',
                          v.id === variant.id
                            ? 'border-navy bg-navy-50/70 ring-1 ring-navy'
                            : 'border-slate-200 bg-white hover:border-slate-300',
                        )}
                      >
                        <span
                          className="h-7 w-7 shrink-0 rounded-full border border-slate-300"
                          style={{ backgroundColor: v.colorHex }}
                        />
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-navy">{v.name}</p>
                          <p className="text-[11px] text-slate-500">
                            {out ? 'Out of stock' : `${v.stockQty} in stock`}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-5">
                <div>
                  <p className="text-sm font-semibold text-navy">Quantity</p>
                  <p className="text-xs text-slate-500">Max {maxQty} available for this variant</p>
                </div>
                <div className="inline-flex items-center rounded-xl border border-slate-300 bg-white">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="px-3.5 py-2 text-base font-bold text-navy hover:bg-slate-50 rounded-l-xl"
                  >
                    −
                  </button>
                  <span className="tnum min-w-[2.5rem] text-center text-sm font-semibold text-navy">{quantity}</span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))}
                    className="px-3.5 py-2 text-base font-bold text-navy hover:bg-slate-50 rounded-r-xl"
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="border-t border-slate-100 pt-5">
                <p className="text-sm font-semibold text-navy mb-3">Payment preference</p>
                <div className="grid gap-3 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => setBookingOption('advance')}
                    className={cn(
                      'rounded-xl border p-4 text-left transition-all',
                      bookingOption === 'advance' ? 'border-navy bg-navy-50/70 ring-1 ring-navy' : 'border-slate-200 bg-white',
                    )}
                  >
                    <p className="text-sm font-semibold text-navy">Token booking deposit</p>
                    <p className="tnum mt-1 font-display text-lg font-bold text-volt-700">
                      {formatINR(Math.min(totalAmount, product.bookingAmount * quantity))}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">Pay balance before dispatch</p>
                  </button>
                  <button
                    type="button"
                    onClick={() => setBookingOption('full')}
                    className={cn(
                      'rounded-xl border p-4 text-left transition-all',
                      bookingOption === 'full' ? 'border-navy bg-navy-50/70 ring-1 ring-navy' : 'border-slate-200 bg-white',
                    )}
                  >
                    <p className="text-sm font-semibold text-navy">Pay full amount</p>
                    <p className="tnum mt-1 font-display text-lg font-bold text-navy">{formatINR(totalAmount)}</p>
                    <p className="mt-1 text-xs text-slate-500">Zero balance pending</p>
                  </button>
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  disabled={variant.stockQty <= 0}
                  onClick={() => setStep(1)}
                  className="btn-primary"
                >
                  Continue to Delivery
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {step === 1 && (
            <form onSubmit={handleSubmit(onDeliverySubmit)} className="card p-6 space-y-4">
              <h2 className="font-display text-lg font-semibold text-navy">2. Customer &amp; delivery details</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="label" htmlFor="bk-name">Full name *</label>
                  <input id="bk-name" {...register('customerName')} className="input" placeholder="e.g., Rohan Kulkarni" />
                  {errors.customerName && <p className="mt-1 text-xs text-rose-600">{errors.customerName.message}</p>}
                </div>
                <div>
                  <label className="label" htmlFor="bk-phone">Mobile number *</label>
                  <input id="bk-phone" {...register('customerPhone')} className="input" placeholder="10-digit Indian mobile" />
                  {errors.customerPhone && <p className="mt-1 text-xs text-rose-600">{errors.customerPhone.message}</p>}
                </div>
              </div>
              <div>
                <label className="label" htmlFor="bk-email">Email address *</label>
                <input id="bk-email" {...register('customerEmail')} className="input" placeholder="you@example.com" />
                {errors.customerEmail && <p className="mt-1 text-xs text-rose-600">{errors.customerEmail.message}</p>}
              </div>
              <div>
                <label className="label" htmlFor="bk-addr">Delivery address *</label>
                <textarea id="bk-addr" rows={2} {...register('deliveryAddress')} className="input" placeholder="House / Flat, Society, Street, Landmark" />
                {errors.deliveryAddress && <p className="mt-1 text-xs text-rose-600">{errors.deliveryAddress.message}</p>}
              </div>
              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="label" htmlFor="bk-city">City *</label>
                  <input id="bk-city" {...register('deliveryCity')} className="input" />
                  {errors.deliveryCity && <p className="mt-1 text-xs text-rose-600">{errors.deliveryCity.message}</p>}
                </div>
                <div>
                  <label className="label" htmlFor="bk-state">State *</label>
                  <input id="bk-state" {...register('deliveryState')} className="input" />
                  {errors.deliveryState && <p className="mt-1 text-xs text-rose-600">{errors.deliveryState.message}</p>}
                </div>
                <div>
                  <label className="label" htmlFor="bk-pin">Pincode *</label>
                  <input id="bk-pin" {...register('deliveryPincode')} className="input" maxLength={6} />
                  {errors.deliveryPincode && <p className="mt-1 text-xs text-rose-600">{errors.deliveryPincode.message}</p>}
                </div>
              </div>
              <div>
                <label className="label" htmlFor="bk-notes">Delivery instructions (optional)</label>
                <input id="bk-notes" {...register('notes')} className="input" placeholder="Preferred call timing, gate info..." />
              </div>

              <div className="flex items-center justify-between pt-2">
                <button type="button" onClick={() => setStep(0)} className="btn-outline">
                  Back
                </button>
                <button type="submit" className="btn-primary">
                  Proceed to Demo Payment
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </form>
          )}

          {step === 2 && customerData && (
            <div className="card p-6 space-y-5">
              <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-amber-900">
                <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
                <div className="text-xs leading-relaxed">
                  <p className="font-semibold">Simulated Payment Gateway — Demo mode</p>
                  <p>No real money is charged. Do not enter real card or bank details. Choose either outcome below to test the platform.</p>
                </div>
              </div>

              <div>
                <h2 className="font-display text-lg font-semibold text-navy">3. Select simulated payment method</h2>
                <div className="mt-3 grid gap-2.5 sm:grid-cols-3">
                  {(['UPI (Demo)', 'Card (Demo)', 'Net Banking (Demo)'] as PaymentMode[]).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setPaymentMode(mode)}
                      className={cn(
                        'rounded-xl border px-4 py-3 text-sm font-semibold transition-all',
                        paymentMode === mode
                          ? 'border-navy bg-navy text-white'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300',
                      )}
                    >
                      {mode}
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-xl bg-surface p-4 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-600">Delivering to</span>
                  <span className="font-semibold text-navy">{customerData.customerName} ({customerData.customerPhone})</span>
                </div>
                <div className="mt-1 flex justify-between">
                  <span className="text-slate-600">City / Pincode</span>
                  <span className="text-slate-800">{customerData.deliveryCity} - {customerData.deliveryPincode}</span>
                </div>
                <div className="mt-3 flex justify-between border-t border-slate-200 pt-3">
                  <span className="font-semibold text-navy">Amount payable now</span>
                  <span className="tnum font-display text-lg font-bold text-volt-700">{formatINR(payableNow)}</span>
                </div>
              </div>

              {paymentFailureMsg && (
                <div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-800">
                  <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
                  <span>{paymentFailureMsg}</span>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <button type="button" onClick={() => setStep(1)} className="btn-outline">
                  Back
                </button>
                <div className="flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleDemoPayment('fail')}
                    className="btn-outline border-rose-300 text-rose-700 hover:bg-rose-50"
                  >
                    <XCircle className="h-4 w-4" />
                    Simulate Failure
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDemoPayment('success')}
                    className="btn-primary"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    Simulate Success ({formatINR(payableNow)})
                  </button>
                </div>
              </div>
            </div>
          )}

          {step === 3 && confirmedResult && (
            <div className="card p-7 space-y-6">
              <div className="flex items-start gap-4">
                <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-volt-100 text-volt-700">
                  <CheckCircle2 className="h-7 w-7" />
                </span>
                <div>
                  <h2 className="font-display text-2xl font-bold text-navy">Booking Confirmed!</h2>
                  <p className="mt-1 text-sm text-slate-600">
                    Booking <span className="font-semibold text-navy">{confirmedResult.booking.id}</span> has been saved and synced to the Admin Panel. Variant stock was automatically reduced.
                  </p>
                </div>
              </div>

              <div className="grid gap-3 rounded-2xl bg-surface p-4 text-sm sm:grid-cols-2 border border-slate-200/70">
                <div>
                  <p className="text-xs text-slate-500">Booking ID</p>
                  <p className="font-semibold text-navy">{confirmedResult.booking.id}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Invoice Number</p>
                  <p className="font-semibold text-navy">{confirmedResult.booking.invoiceNo}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Payment Receipt</p>
                  <p className="font-semibold text-navy">{confirmedResult.payment.receiptNo}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Confirmed On</p>
                  <p className="font-semibold text-navy">{formatDateTime(confirmedResult.booking.createdAt)}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Amount Paid (Demo)</p>
                  <p className="tnum font-semibold text-volt-700">{formatINR(confirmedResult.booking.paidAmount)}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Balance Remaining</p>
                  <p className="tnum font-semibold text-navy">{formatINR(confirmedResult.booking.balanceAmount)}</p>
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => downloadReceiptPDF(confirmedResult.payment, confirmedResult.booking, settings)}
                  className="btn-navy"
                >
                  <Download className="h-4 w-4" />
                  Download Receipt PDF
                </button>
                <button
                  type="button"
                  onClick={() => downloadInvoicePDF(confirmedResult.booking, settings)}
                  className="btn-primary"
                >
                  <Download className="h-4 w-4" />
                  Download GST Invoice PDF
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 text-sm">
                <Link to="/admin/bookings" className="font-semibold text-navy hover:text-volt-700">
                  View in Admin Panel →
                </Link>
                <Link to="/app" className="inline-flex items-center gap-1.5 font-semibold text-pulse-700 hover:underline">
                  <Smartphone className="h-4 w-4" />
                  Track in Customer App →
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* Sticky Order Summary */}
        <aside className="lg:col-span-4">
          <div className="card sticky top-20 p-5 space-y-4">
            <h3 className="font-display text-sm font-semibold text-navy">Order Summary</h3>
            <div className="rounded-xl bg-surface p-3 aspect-[16/10]">
              <ProductIllustration
                illustrationKey={product.illustrationKey}
                accentHex={variant.colorHex}
                customImageUrl={product.images[0]}
                alt={product.name}
              />
            </div>
            <div>
              <p className="font-display text-base font-semibold text-navy">{product.name}</p>
              <p className="text-xs text-slate-500">{variant.name} · SKU {variant.sku}</p>
            </div>
            <div className="space-y-2 border-t border-slate-100 pt-3 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Unit price × {quantity}</span>
                <span className="tnum">{formatINR(totalAmount)}</span>
              </div>
              <div className="flex justify-between text-slate-500 text-xs">
                <span>Taxable value</span>
                <span className="tnum">{formatINR(subtotal)}</span>
              </div>
              <div className="flex justify-between text-slate-500 text-xs">
                <span>Incl. GST ({product.gstRate}%)</span>
                <span className="tnum">{formatINR(gstAmount)}</span>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-2 font-semibold text-navy">
                <span>Total</span>
                <span className="tnum">{formatINR(totalAmount)}</span>
              </div>
              <div className="flex justify-between text-volt-700 font-semibold">
                <span>Payable now</span>
                <span className="tnum">{formatINR(payableNow)}</span>
              </div>
              {balanceLater > 0 && (
                <div className="flex justify-between text-xs text-slate-500">
                  <span>Balance before dispatch</span>
                  <span className="tnum">{formatINR(balanceLater)}</span>
                </div>
              )}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};
