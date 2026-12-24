/**
 * Clean service façade layer wrapping the local Zustand store.
 * Swap these functions with fetch/axios calls to Node.js + Express + Prisma + PostgreSQL
 * when moving from client demo to production backend.
 */
import { useAppStore, type CreateBookingInput, type CreateEnquiryInput, type CreateServiceInput, type CreateWarrantyInput } from '../store/useAppStore';
import type { BookingStatus, PaymentMode, ProductCategory, ServicePriority, ServiceStatus } from '../types';

export const catalogService = {
  getPublishedProducts: (category?: ProductCategory) =>
    useAppStore
      .getState()
      .products.filter((p) => p.published && (!category || p.category === category)),
  getProductBySlug: (slug: string) =>
    useAppStore.getState().products.find((p) => p.slug === slug),
  getProductById: (id: string) =>
    useAppStore.getState().products.find((p) => p.id === id),
};

export const bookingService = {
  create: (input: CreateBookingInput) => useAppStore.getState().createBooking(input),
  updateStatus: (bookingId: string, status: BookingStatus, note?: string, serialNumber?: string) =>
    useAppStore.getState().updateBookingStatus(bookingId, status, note, serialNumber),
  recordPayment: (bookingId: string, amount: number, mode: PaymentMode, type: 'Advance' | 'Balance' | 'Full' | 'Refund', notes?: string) =>
    useAppStore.getState().recordPayment({ bookingId, amount, mode, type, notes }),
};

export const enquiryService = {
  submit: (input: CreateEnquiryInput) => useAppStore.getState().createEnquiry(input),
};

export const warrantyService = {
  register: (input: CreateWarrantyInput) => useAppStore.getState().createWarranty(input),
  approve: (id: string) => useAppStore.getState().approveWarranty(id),
  reject: (id: string, reason: string) => useAppStore.getState().rejectWarranty(id, reason),
};

export const serviceDeskApi = {
  createTicket: (input: CreateServiceInput) => useAppStore.getState().createServiceRequest(input),
  updateTicket: (id: string, patch: { status?: ServiceStatus; assignedTo?: string; priority?: ServicePriority; remark?: string }) =>
    useAppStore.getState().updateServiceRequest({ id, ...patch }),
};

export const simulatedAuthService = {
  DEMO_OTP: '123456',
  verifyOtp: (phone: string, otp: string, name?: string) => {
    if (otp.trim() !== '123456') {
      return { ok: false as const, error: 'Use demo OTP 123456 to continue.' };
    }
    const customer = useAppStore.getState().customerLoginByPhone(phone, name);
    return { ok: true as const, customer };
  },
};
