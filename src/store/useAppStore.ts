import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import {
  INITIAL_ACTIVITY_LOG,
  INITIAL_BOOKINGS,
  INITIAL_CMS,
  INITIAL_CUSTOMERS,
  INITIAL_ENQUIRIES,
  INITIAL_NOTIFICATIONS,
  INITIAL_PAYMENTS,
  INITIAL_PRODUCTS,
  INITIAL_SERVICE_REQUESTS,
  INITIAL_SETTINGS,
  INITIAL_STAFF,
  INITIAL_STOCK_LEDGER,
  INITIAL_WARRANTIES,
} from '../data/seed';
import type {
  ActivityLogEntry,
  AdminRole,
  AppNotification,
  Banner,
  Booking,
  BookingStatus,
  CmsContent,
  CompanySettings,
  Customer,
  CustomerAddress,
  Enquiry,
  EnquiryStatus,
  FaqItem,
  GalleryItem,
  Payment,
  PaymentMode,
  PolicyPageContent,
  Product,
  ServicePriority,
  ServiceRequest,
  ServiceStatus,
  ShowroomInfo,
  StaffUser,
  StockLedgerEntry,
  Testimonial,
  ToastMessage,
  WarrantyRegistration,
} from '../types';
import { addDaysISO, addMonthsISO, computeGstBreakdown } from '../utils/format';

export const STORE_STORAGE_KEY = 'ev-sigma-demo-v1';

export interface CreateBookingInput {
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  deliveryAddress: string;
  deliveryCity: string;
  deliveryState: string;
  deliveryPincode: string;
  productId: string;
  variantId: string;
  quantity: number;
  bookingOption: 'full' | 'advance';
  paymentMode: PaymentMode;
  source: 'website' | 'app' | 'admin';
  notes?: string;
}

export interface CreateEnquiryInput {
  name: string;
  phone: string;
  email: string;
  city: string;
  productId?: string;
  message: string;
  source: 'website' | 'whatsapp' | 'app' | 'showroom';
}

export interface CreateWarrantyInput {
  customerId: string;
  productId: string;
  variantName: string;
  serialNumber: string;
  purchaseDate: string;
  invoiceNo?: string;
}

export interface CreateServiceInput {
  customerId: string;
  productId: string;
  serialNumber: string;
  issueType: string;
  description: string;
  priority: ServicePriority;
  photos: string[];
}

interface AppState {
  // Core domain data
  products: Product[];
  customers: Customer[];
  bookings: Booking[];
  payments: Payment[];
  enquiries: Enquiry[];
  warranties: WarrantyRegistration[];
  serviceRequests: ServiceRequest[];
  stockLedger: StockLedgerEntry[];
  cms: CmsContent;
  settings: CompanySettings;
  staff: StaffUser[];
  notifications: AppNotification[];
  activityLog: ActivityLogEntry[];

  // Sessions
  adminSession: {
    userId: string;
    name: string;
    email: string;
    role: AdminRole;
    roleLabel: string;
  } | null;
  customerSessionId: string | null;

  // Ephemeral UI toasts (not persisted)
  toasts: ToastMessage[];
  pushToast: (toast: Omit<ToastMessage, 'id'>) => void;
  dismissToast: (id: string) => void;

  // Auth actions
  adminLogin: (email: string, password: string) => { ok: boolean; error?: string };
  adminLoginAsRole: (role: AdminRole) => void;
  adminLogout: () => void;
  customerLoginByPhone: (phone: string, name?: string) => Customer;
  customerLogout: () => void;

  // Product actions
  addProduct: (product: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>) => Product;
  updateProduct: (id: string, patch: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  toggleProductPublished: (id: string) => void;

  // Stock actions
  adjustStock: (input: {
    productId: string;
    variantId: string;
    type: 'IN' | 'OUT' | 'ADJUST';
    quantity: number;
    reason: string;
  }) => void;

  // Booking & payment actions
  createBooking: (input: CreateBookingInput) => { booking: Booking; payment: Payment; customer: Customer };
  updateBookingStatus: (bookingId: string, status: BookingStatus, note?: string, serialNumber?: string) => void;
  rescheduleBooking: (bookingId: string, newDateISO: string, note?: string) => void;
  recordPayment: (input: {
    bookingId: string;
    amount: number;
    mode: PaymentMode;
    type: 'Advance' | 'Balance' | 'Full' | 'Refund';
    notes?: string;
  }) => Payment | null;

  // Customer actions
  updateCustomerProfile: (customerId: string, patch: Partial<Pick<Customer, 'name' | 'email' | 'city' | 'state' | 'pincode' | 'address'>>) => void;
  addCustomerAddress: (customerId: string, address: Omit<CustomerAddress, 'id'>) => void;
  deleteCustomerAddress: (customerId: string, addressId: string) => void;

  // Enquiry actions
  createEnquiry: (input: CreateEnquiryInput) => Enquiry;
  updateEnquiry: (id: string, patch: { status?: EnquiryStatus; assignedTo?: string }) => void;
  addEnquiryNote: (id: string, text: string) => void;

  // Warranty actions
  createWarranty: (input: CreateWarrantyInput) => WarrantyRegistration;
  approveWarranty: (id: string) => void;
  rejectWarranty: (id: string, reason: string) => void;

  // Service actions
  createServiceRequest: (input: CreateServiceInput) => ServiceRequest;
  updateServiceRequest: (input: {
    id: string;
    status?: ServiceStatus;
    assignedTo?: string;
    priority?: ServicePriority;
    remark?: string;
  }) => void;

  // Notification actions
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: (customerId: string) => void;

  // CMS actions
  upsertBanner: (banner: Banner) => void;
  deleteBanner: (id: string) => void;
  upsertTestimonial: (item: Testimonial) => void;
  deleteTestimonial: (id: string) => void;
  upsertFaq: (item: FaqItem) => void;
  deleteFaq: (id: string) => void;
  upsertGalleryItem: (item: GalleryItem) => void;
  deleteGalleryItem: (id: string) => void;
  updateShowroom: (showroom: ShowroomInfo) => void;
  updatePolicy: (policy: PolicyPageContent) => void;

  // Settings & Staff
  updateSettings: (patch: Partial<CompanySettings>) => void;
  toggleStaffActive: (staffId: string) => void;
  resetDemoData: () => void;
}

const nowISO = () => new Date().toISOString();

const makeSeq = (prefix: string, currentCount: number, offset = 1001) =>
  `${prefix}-${offset + currentCount + 1}`;

function initialDataSlice() {
  return {
    products: structuredClone(INITIAL_PRODUCTS),
    customers: structuredClone(INITIAL_CUSTOMERS),
    bookings: structuredClone(INITIAL_BOOKINGS),
    payments: structuredClone(INITIAL_PAYMENTS),
    enquiries: structuredClone(INITIAL_ENQUIRIES),
    warranties: structuredClone(INITIAL_WARRANTIES),
    serviceRequests: structuredClone(INITIAL_SERVICE_REQUESTS),
    stockLedger: structuredClone(INITIAL_STOCK_LEDGER),
    cms: structuredClone(INITIAL_CMS),
    settings: structuredClone(INITIAL_SETTINGS),
    staff: structuredClone(INITIAL_STAFF),
    notifications: structuredClone(INITIAL_NOTIFICATIONS),
    activityLog: structuredClone(INITIAL_ACTIVITY_LOG),
  };
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      ...initialDataSlice(),
      adminSession: null,
      customerSessionId: INITIAL_CUSTOMERS[0].id, // default demo customer pre-selected option
      toasts: [],

      pushToast: (toast) => {
        const id = `t-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        set((s) => ({ toasts: [...s.toasts.slice(-3), { ...toast, id }] }));
        setTimeout(() => {
          get().dismissToast(id);
        }, 4200);
      },

      dismissToast: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),

      // ---------- Auth ----------
      adminLogin: (email, password) => {
        const user = get().staff.find(
          (u) => u.email.toLowerCase() === email.trim().toLowerCase() && u.active,
        );
        if (!user || user.password !== password) {
          return { ok: false, error: 'Invalid demo credentials. Use one of the quick role buttons below.' };
        }
        set({
          adminSession: {
            userId: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
            roleLabel: user.roleLabel,
          },
        });
        return { ok: true };
      },

      adminLoginAsRole: (role) => {
        const user = get().staff.find((u) => u.role === role) || get().staff[0];
        set({
          adminSession: {
            userId: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
            roleLabel: user.roleLabel,
          },
        });
      },

      adminLogout: () => set({ adminSession: null }),

      customerLoginByPhone: (phone, name) => {
        const cleanPhone = phone.replace(/\D/g, '').slice(-10);
        const existing = get().customers.find((c) => c.phone === cleanPhone);
        if (existing) {
          set({ customerSessionId: existing.id });
          return existing;
        }
        const newCustomer: Customer = {
          id: `cust-${String(get().customers.length + 1).padStart(3, '0')}-${Date.now().toString().slice(-3)}`,
          name: name?.trim() || 'New Rider',
          phone: cleanPhone,
          email: `rider.${cleanPhone.slice(-4)}@example.com`,
          city: 'Pune',
          state: 'Maharashtra',
          pincode: '411001',
          address: 'Added via Customer App',
          addresses: [],
          source: 'app',
          createdAt: nowISO(),
        };
        set((s) => ({
          customers: [newCustomer, ...s.customers],
          customerSessionId: newCustomer.id,
          notifications: [
            {
              id: `notif-${Date.now()}`,
              customerId: newCustomer.id,
              title: 'Welcome to EV SIGMA',
              message: 'Your demo customer account is active. Book products or register a warranty anytime.',
              category: 'promo',
              read: false,
              createdAt: nowISO(),
            },
            ...s.notifications,
          ],
          activityLog: [
            {
              id: `act-${Date.now()}`,
              actor: newCustomer.name,
              role: 'Customer',
              action: `Signed up via Customer App (${cleanPhone})`,
              entityType: 'customer',
              entityId: newCustomer.id,
              createdAt: nowISO(),
            },
            ...s.activityLog,
          ],
        }));
        return newCustomer;
      },

      customerLogout: () => set({ customerSessionId: null }),

      // ---------- Products ----------
      addProduct: (input) => {
        const actor = get().adminSession?.name || 'Admin';
        const role = get().adminSession?.roleLabel || 'Admin';
        const product: Product = {
          ...input,
          id: `prod-${Date.now().toString(36)}`,
          createdAt: nowISO(),
          updatedAt: nowISO(),
        };
        set((s) => ({
          products: [product, ...s.products],
          activityLog: [
            {
              id: `act-${Date.now()}`,
              actor,
              role,
              action: `Added product ${product.name}`,
              entityType: 'product',
              entityId: product.id,
              createdAt: nowISO(),
            },
            ...s.activityLog,
          ],
        }));
        return product;
      },

      updateProduct: (id, patch) => {
        const actor = get().adminSession?.name || 'Admin';
        const role = get().adminSession?.roleLabel || 'Admin';
        const target = get().products.find((p) => p.id === id);
        set((s) => ({
          products: s.products.map((p) => (p.id === id ? { ...p, ...patch, updatedAt: nowISO() } : p)),
          activityLog: [
            {
              id: `act-${Date.now()}`,
              actor,
              role,
              action: `Updated product ${target?.name || id}`,
              entityType: 'product',
              entityId: id,
              createdAt: nowISO(),
            },
            ...s.activityLog,
          ],
        }));
      },

      deleteProduct: (id) => {
        const actor = get().adminSession?.name || 'Admin';
        const role = get().adminSession?.roleLabel || 'Admin';
        const target = get().products.find((p) => p.id === id);
        set((s) => ({
          products: s.products.filter((p) => p.id !== id),
          activityLog: [
            {
              id: `act-${Date.now()}`,
              actor,
              role,
              action: `Deleted product ${target?.name || id}`,
              entityType: 'product',
              entityId: id,
              createdAt: nowISO(),
            },
            ...s.activityLog,
          ],
        }));
      },

      toggleProductPublished: (id) => {
        const target = get().products.find((p) => p.id === id);
        if (!target) return;
        get().updateProduct(id, { published: !target.published });
      },

      // ---------- Stock ----------
      adjustStock: ({ productId, variantId, type, quantity, reason }) => {
        const actor = get().adminSession?.name || 'Admin';
        const role = get().adminSession?.roleLabel || 'Admin';
        const product = get().products.find((p) => p.id === productId);
        const variant = product?.variants.find((v) => v.id === variantId);
        if (!product || !variant) return;

        const qty = Math.max(0, Math.round(quantity));
        const newBalance =
          type === 'IN'
            ? variant.stockQty + qty
            : type === 'OUT'
              ? Math.max(0, variant.stockQty - qty)
              : qty;

        const ledgerEntry: StockLedgerEntry = {
          id: `stk-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
          productId,
          productName: product.name,
          variantId,
          variantName: variant.name,
          sku: variant.sku,
          type,
          quantity: qty,
          balanceAfter: newBalance,
          reason: reason.trim() || `Manual ${type}`,
          by: actor,
          createdAt: nowISO(),
        };

        set((s) => ({
          products: s.products.map((p) =>
            p.id !== productId
              ? p
              : {
                  ...p,
                  updatedAt: nowISO(),
                  variants: p.variants.map((v) => (v.id === variantId ? { ...v, stockQty: newBalance } : v)),
                },
          ),
          stockLedger: [ledgerEntry, ...s.stockLedger],
          activityLog: [
            {
              id: `act-${Date.now()}`,
              actor,
              role,
              action: `Stock ${type}: ${product.name} (${variant.name}) → ${newBalance} units`,
              entityType: 'stock',
              entityId: ledgerEntry.id,
              createdAt: nowISO(),
            },
            ...s.activityLog,
          ],
        }));
      },

      // ---------- Bookings & Payments ----------
      createBooking: (input) => {
        const state = get();
        const product = state.products.find((p) => p.id === input.productId);
        if (!product) throw new Error('Product not found');
        const variant = product.variants.find((v) => v.id === input.variantId) || product.variants[0];
        if (!variant) throw new Error('Variant not found');

        const qty = Math.max(1, input.quantity);
        const unitPrice = product.offerPrice + variant.priceDelta;
        const gross = unitPrice * qty;
        const { subtotal, gstAmount, totalAmount } = computeGstBreakdown(gross, product.gstRate);
        const paidAmount = input.bookingOption === 'full' ? totalAmount : Math.min(totalAmount, product.bookingAmount * qty);
        const balanceAmount = Math.max(0, totalAmount - paidAmount);
        const paymentStatus: Booking['paymentStatus'] = balanceAmount === 0 ? 'Paid' : 'Partial';

        // Match or create customer by phone
        const cleanPhone = input.customerPhone.replace(/\D/g, '').slice(-10);
        let customer = state.customers.find((c) => c.phone === cleanPhone);
        let updatedCustomers = state.customers;

        if (!customer) {
          customer = {
            id: `cust-${String(state.customers.length + 1).padStart(3, '0')}-${Date.now().toString().slice(-3)}`,
            name: input.customerName.trim(),
            phone: cleanPhone,
            email: input.customerEmail.trim(),
            city: input.deliveryCity.trim(),
            state: input.deliveryState.trim(),
            pincode: input.deliveryPincode.trim(),
            address: input.deliveryAddress.trim(),
            addresses: [
              {
                id: `addr-${Date.now()}`,
                label: 'Delivery',
                line1: input.deliveryAddress.trim(),
                city: input.deliveryCity.trim(),
                state: input.deliveryState.trim(),
                pincode: input.deliveryPincode.trim(),
                isDefault: true,
              },
            ],
            source: input.source,
            createdAt: nowISO(),
          };
          updatedCustomers = [customer, ...state.customers];
        } else {
          updatedCustomers = state.customers.map((c) =>
            c.id === customer!.id
              ? { ...c, name: input.customerName.trim() || c.name, email: input.customerEmail.trim() || c.email }
              : c,
          );
        }

        const seqNum = 1001 + state.bookings.length;
        const bookingId = `BK-2026-${seqNum}`;
        const invoiceNo = `EVS/26-27/${seqNum}`;
        const serialPrefix = product.category === 'scooter' ? 'EVSS' : 'EVSB';
        const serialNumber = `${serialPrefix}${String(Date.now()).slice(-6)}${seqNum % 10}`;
        const createdAt = nowISO();

        const booking: Booking = {
          id: bookingId,
          invoiceNo,
          customerId: customer.id,
          customerName: input.customerName.trim(),
          customerPhone: cleanPhone,
          customerEmail: input.customerEmail.trim(),
          deliveryAddress: input.deliveryAddress.trim(),
          deliveryCity: input.deliveryCity.trim(),
          deliveryState: input.deliveryState.trim(),
          deliveryPincode: input.deliveryPincode.trim(),
          productId: product.id,
          productName: product.name,
          productCategory: product.category,
          variantId: variant.id,
          variantName: variant.name,
          variantColorHex: variant.colorHex,
          sku: variant.sku,
          quantity: qty,
          unitPrice,
          subtotal,
          gstRate: product.gstRate,
          gstAmount,
          totalAmount,
          bookingOption: input.bookingOption,
          paidAmount,
          balanceAmount,
          paymentStatus,
          status: 'Confirmed',
          source: input.source,
          serialNumber,
          expectedDeliveryDate: addDaysISO(createdAt, 5),
          notes: input.notes,
          statusHistory: [
            { status: 'Pending', at: createdAt, note: `Booking submitted via ${input.source}`, by: customer.name },
            { status: 'Confirmed', at: createdAt, note: `Demo payment confirmed (${input.paymentMode})`, by: 'System' },
          ],
          createdAt,
          updatedAt: createdAt,
        };

        const payment: Payment = {
          id: makeSeq('PAY-2026', state.payments.length, 2000),
          receiptNo: `RCPT/${3001 + state.payments.length}`,
          bookingId,
          customerId: customer.id,
          customerName: customer.name,
          type: input.bookingOption === 'full' ? 'Full' : 'Advance',
          amount: paidAmount,
          mode: input.paymentMode,
          referenceNo: `DEMO-UTR-${Date.now().toString().slice(-6)}`,
          status: 'Success',
          notes: `Simulated ${input.bookingOption} payment via ${input.source}`,
          createdAt,
        };

        const newStock = Math.max(0, variant.stockQty - qty);
        const stockEntry: StockLedgerEntry = {
          id: `stk-${Date.now()}`,
          productId: product.id,
          productName: product.name,
          variantId: variant.id,
          variantName: variant.name,
          sku: variant.sku,
          type: 'OUT',
          quantity: qty,
          balanceAfter: newStock,
          reason: `Confirmed booking ${bookingId}`,
          referenceId: bookingId,
          by: 'System',
          createdAt,
        };

        const notification: AppNotification = {
          id: `notif-${Date.now()}`,
          customerId: customer.id,
          title: `Booking Confirmed — ${bookingId}`,
          message: `Your order for ${product.name} (${variant.name}) × ${qty} is confirmed. Receipt ${payment.receiptNo} is ready.`,
          category: 'booking',
          referenceId: bookingId,
          read: false,
          createdAt,
        };

        const activity: ActivityLogEntry = {
          id: `act-${Date.now()}`,
          actor: customer.name,
          role: input.source === 'admin' ? 'Admin' : 'Customer',
          action: `New booking ${bookingId} — ${product.name} (${variant.name})`,
          entityType: 'booking',
          entityId: bookingId,
          createdAt,
        };

        set({
          customers: updatedCustomers,
          bookings: [booking, ...state.bookings],
          payments: [payment, ...state.payments],
          products: state.products.map((p) =>
            p.id !== product.id
              ? p
              : {
                  ...p,
                  updatedAt: createdAt,
                  variants: p.variants.map((v) => (v.id === variant.id ? { ...v, stockQty: newStock } : v)),
                },
          ),
          stockLedger: [stockEntry, ...state.stockLedger],
          notifications: [notification, ...state.notifications],
          activityLog: [activity, ...state.activityLog],
          // Keep current customer session in app in sync if booking from app
          customerSessionId: input.source === 'app' ? customer.id : state.customerSessionId,
        });

        return { booking, payment, customer };
      },

      updateBookingStatus: (bookingId, status, note, serialNumber) => {
        const state = get();
        const existing = state.bookings.find((b) => b.id === bookingId);
        if (!existing) return;

        const actor = state.adminSession?.name || 'Admin';
        const role = state.adminSession?.roleLabel || 'Admin';
        const ts = nowISO();
        const historyNote = note?.trim() || `Status updated to ${status}`;

        // Auto-restore stock if transitioning into Cancelled from non-cancelled
        let updatedProducts = state.products;
        let updatedLedger = state.stockLedger;
        let updatedPaymentStatus = existing.paymentStatus;
        let updatedPayments = state.payments;

        if (status === 'Cancelled' && existing.status !== 'Cancelled') {
          const prod = state.products.find((p) => p.id === existing.productId);
          const variant = prod?.variants.find((v) => v.id === existing.variantId);
          if (prod && variant) {
            const restored = variant.stockQty + existing.quantity;
            updatedProducts = state.products.map((p) =>
              p.id !== prod.id
                ? p
                : {
                    ...p,
                    variants: p.variants.map((v) => (v.id === variant.id ? { ...v, stockQty: restored } : v)),
                  },
            );
            updatedLedger = [
              {
                id: `stk-${Date.now()}`,
                productId: prod.id,
                productName: prod.name,
                variantId: variant.id,
                variantName: variant.name,
                sku: variant.sku,
                type: 'IN',
                quantity: existing.quantity,
                balanceAfter: restored,
                reason: `Restored from cancelled booking ${bookingId}`,
                referenceId: bookingId,
                by: actor,
                createdAt: ts,
              },
              ...state.stockLedger,
            ];
          }
          if (existing.paidAmount > 0) {
            updatedPaymentStatus = 'Refunded';
            updatedPayments = [
              {
                id: makeSeq('PAY-2026', state.payments.length, 2000),
                receiptNo: `RCPT/${3001 + state.payments.length}`,
                bookingId,
                customerId: existing.customerId,
                customerName: existing.customerName,
                type: 'Refund',
                amount: existing.paidAmount,
                mode: 'UPI (Demo)',
                referenceNo: `DEMO-RFD-${Date.now().toString().slice(-5)}`,
                status: 'Refunded',
                notes: 'Auto-created demo refund on cancellation',
                createdAt: ts,
              },
              ...state.payments,
            ];
          }
        }

        const notif: AppNotification = {
          id: `notif-${Date.now()}`,
          customerId: existing.customerId,
          title: `Order ${bookingId}: ${status}`,
          message: `${existing.productName} (${existing.variantName}) is now ${status}. ${historyNote}`,
          category: 'booking',
          referenceId: bookingId,
          read: false,
          createdAt: ts,
        };

        set({
          products: updatedProducts,
          stockLedger: updatedLedger,
          payments: updatedPayments,
          bookings: state.bookings.map((b) =>
            b.id !== bookingId
              ? b
              : {
                  ...b,
                  status,
                  paymentStatus: updatedPaymentStatus,
                  serialNumber: serialNumber !== undefined ? serialNumber : b.serialNumber,
                  updatedAt: ts,
                  statusHistory: [...b.statusHistory, { status, at: ts, note: historyNote, by: actor }],
                },
          ),
          notifications: [notif, ...state.notifications],
          activityLog: [
            {
              id: `act-${Date.now()}`,
              actor,
              role,
              action: `Updated booking ${bookingId} → ${status}`,
              entityType: 'booking',
              entityId: bookingId,
              createdAt: ts,
            },
            ...state.activityLog,
          ],
        });
      },

      rescheduleBooking: (bookingId, newDateISO, note) => {
        const state = get();
        const existing = state.bookings.find((b) => b.id === bookingId);
        if (!existing) return;
        const actor = state.adminSession?.name || 'Admin';
        const ts = nowISO();
        set({
          bookings: state.bookings.map((b) =>
            b.id !== bookingId
              ? b
              : {
                  ...b,
                  expectedDeliveryDate: newDateISO,
                  updatedAt: ts,
                  statusHistory: [
                    ...b.statusHistory,
                    { status: b.status, at: ts, note: note || 'Delivery rescheduled', by: actor },
                  ],
                },
          ),
          notifications: [
            {
              id: `notif-${Date.now()}`,
              customerId: existing.customerId,
              title: `Delivery Rescheduled — ${bookingId}`,
              message: `New expected delivery date updated for ${existing.productName}.`,
              category: 'booking',
              referenceId: bookingId,
              read: false,
              createdAt: ts,
            },
            ...state.notifications,
          ],
        });
      },

      recordPayment: ({ bookingId, amount, mode, type, notes }) => {
        const state = get();
        const booking = state.bookings.find((b) => b.id === bookingId);
        if (!booking) return null;
        const actor = state.adminSession?.name || 'Accounts';
        const role = state.adminSession?.roleLabel || 'Accounts';
        const ts = nowISO();
        const safeAmt = Math.max(1, Math.round(amount));

        const payment: Payment = {
          id: makeSeq('PAY-2026', state.payments.length, 2000),
          receiptNo: `RCPT/${3001 + state.payments.length}`,
          bookingId,
          customerId: booking.customerId,
          customerName: booking.customerName,
          type,
          amount: safeAmt,
          mode,
          referenceNo: `DEMO-TXN-${Date.now().toString().slice(-6)}`,
          status: type === 'Refund' ? 'Refunded' : 'Success',
          notes,
          createdAt: ts,
        };

        const newPaid =
          type === 'Refund' ? Math.max(0, booking.paidAmount - safeAmt) : Math.min(booking.totalAmount, booking.paidAmount + safeAmt);
        const newBalance = Math.max(0, booking.totalAmount - newPaid);
        const newPayStatus: Booking['paymentStatus'] =
          type === 'Refund' && newPaid === 0 ? 'Refunded' : newBalance === 0 ? 'Paid' : newPaid > 0 ? 'Partial' : 'Pending';

        set({
          payments: [payment, ...state.payments],
          bookings: state.bookings.map((b) =>
            b.id !== bookingId
              ? b
              : { ...b, paidAmount: newPaid, balanceAmount: newBalance, paymentStatus: newPayStatus, updatedAt: ts },
          ),
          notifications: [
            {
              id: `notif-${Date.now()}`,
              customerId: booking.customerId,
              title: `${type} Recorded — ${bookingId}`,
              message: `${payment.receiptNo}: ₹${safeAmt.toLocaleString('en-IN')} (${mode}).`,
              category: 'payment',
              referenceId: bookingId,
              read: false,
              createdAt: ts,
            },
            ...state.notifications,
          ],
          activityLog: [
            {
              id: `act-${Date.now()}`,
              actor,
              role,
              action: `Recorded ${type.toLowerCase()} ₹${safeAmt.toLocaleString('en-IN')} for ${bookingId}`,
              entityType: 'payment',
              entityId: payment.id,
              createdAt: ts,
            },
            ...state.activityLog,
          ],
        });
        return payment;
      },

      // ---------- Customers ----------
      updateCustomerProfile: (customerId, patch) =>
        set((s) => ({
          customers: s.customers.map((c) => (c.id === customerId ? { ...c, ...patch } : c)),
        })),

      addCustomerAddress: (customerId, addr) =>
        set((s) => ({
          customers: s.customers.map((c) => {
            if (c.id !== customerId) return c;
            const nextId = `addr-${Date.now()}`;
            const updated = addr.isDefault
              ? c.addresses.map((a) => ({ ...a, isDefault: false }))
              : c.addresses;
            return { ...c, addresses: [...updated, { ...addr, id: nextId }] };
          }),
        })),

      deleteCustomerAddress: (customerId, addressId) =>
        set((s) => ({
          customers: s.customers.map((c) =>
            c.id === customerId ? { ...c, addresses: c.addresses.filter((a) => a.id !== addressId) } : c,
          ),
        })),

      // ---------- Enquiries ----------
      createEnquiry: (input) => {
        const state = get();
        const prod = input.productId ? state.products.find((p) => p.id === input.productId) : undefined;
        const ts = nowISO();
        const enquiry: Enquiry = {
          id: `ENQ-2026-${101 + state.enquiries.length}`,
          name: input.name.trim(),
          phone: input.phone.replace(/\D/g, '').slice(-10),
          email: input.email.trim(),
          city: input.city.trim(),
          productId: input.productId,
          productName: prod?.name,
          message: input.message.trim(),
          status: 'New',
          source: input.source,
          notes: [],
          createdAt: ts,
          updatedAt: ts,
        };
        set({
          enquiries: [enquiry, ...state.enquiries],
          activityLog: [
            {
              id: `act-${Date.now()}`,
              actor: enquiry.name,
              role: 'Lead',
              action: `New enquiry ${enquiry.id}${prod ? ` for ${prod.name}` : ''}`,
              entityType: 'enquiry',
              entityId: enquiry.id,
              createdAt: ts,
            },
            ...state.activityLog,
          ],
        });
        return enquiry;
      },

      updateEnquiry: (id, patch) => {
        const actor = get().adminSession?.name || 'Admin';
        const role = get().adminSession?.roleLabel || 'Sales';
        const ts = nowISO();
        set((s) => ({
          enquiries: s.enquiries.map((e) => (e.id === id ? { ...e, ...patch, updatedAt: ts } : e)),
          activityLog: [
            {
              id: `act-${Date.now()}`,
              actor,
              role,
              action: `Updated enquiry ${id}${patch.status ? ` → ${patch.status}` : ''}`,
              entityType: 'enquiry',
              entityId: id,
              createdAt: ts,
            },
            ...s.activityLog,
          ],
        }));
      },

      addEnquiryNote: (id, text) => {
        const actor = get().adminSession?.name || 'Sales Executive';
        const ts = nowISO();
        set((s) => ({
          enquiries: s.enquiries.map((e) =>
            e.id !== id
              ? e
              : {
                  ...e,
                  updatedAt: ts,
                  notes: [...e.notes, { id: `note-${Date.now()}`, text: text.trim(), by: actor, at: ts }],
                },
          ),
        }));
      },

      // ---------- Warranties ----------
      createWarranty: (input) => {
        const state = get();
        const customer = state.customers.find((c) => c.id === input.customerId);
        const product = state.products.find((p) => p.id === input.productId);
        if (!customer || !product) throw new Error('Customer or product missing');
        const ts = nowISO();
        const seq = 101 + state.warranties.length;
        const warranty: WarrantyRegistration = {
          id: `WRT-2026-${seq}`,
          certificateNo: `EVS-CERT-${26000 + seq}`,
          customerId: customer.id,
          customerName: customer.name,
          customerPhone: customer.phone,
          productId: product.id,
          productName: product.name,
          variantName: input.variantName,
          serialNumber: input.serialNumber.trim().toUpperCase(),
          purchaseDate: input.purchaseDate,
          invoiceNo: input.invoiceNo?.trim() || undefined,
          warrantyMonths: product.warrantyMonths,
          status: 'Pending',
          createdAt: ts,
          updatedAt: ts,
        };
        set({
          warranties: [warranty, ...state.warranties],
          activityLog: [
            {
              id: `act-${Date.now()}`,
              actor: customer.name,
              role: 'Customer',
              action: `Submitted warranty ${warranty.id} (${warranty.serialNumber})`,
              entityType: 'warranty',
              entityId: warranty.id,
              createdAt: ts,
            },
            ...state.activityLog,
          ],
        });
        return warranty;
      },

      approveWarranty: (id) => {
        const state = get();
        const target = state.warranties.find((w) => w.id === id);
        if (!target) return;
        const actor = state.adminSession?.name || 'Service Manager';
        const role = state.adminSession?.roleLabel || 'Service';
        const ts = nowISO();
        const startDate = target.purchaseDate || ts;
        const expiryDate = addMonthsISO(startDate, target.warrantyMonths);
        set({
          warranties: state.warranties.map((w) =>
            w.id !== id
              ? w
              : {
                  ...w,
                  status: 'Approved',
                  startDate,
                  expiryDate,
                  approvedBy: actor,
                  rejectionReason: undefined,
                  updatedAt: ts,
                },
          ),
          notifications: [
            {
              id: `notif-${Date.now()}`,
              customerId: target.customerId,
              title: `Warranty Approved — ${target.certificateNo}`,
              message: `Your warranty for ${target.productName} (${target.serialNumber}) is approved. Download your PDF certificate in My Products.`,
              category: 'warranty',
              referenceId: target.id,
              read: false,
              createdAt: ts,
            },
            ...state.notifications,
          ],
          activityLog: [
            {
              id: `act-${Date.now()}`,
              actor,
              role,
              action: `Approved warranty ${target.certificateNo} (${target.productName})`,
              entityType: 'warranty',
              entityId: target.id,
              createdAt: ts,
            },
            ...state.activityLog,
          ],
        });
      },

      rejectWarranty: (id, reason) => {
        const state = get();
        const target = state.warranties.find((w) => w.id === id);
        if (!target) return;
        const actor = state.adminSession?.name || 'Service Manager';
        const role = state.adminSession?.roleLabel || 'Service';
        const ts = nowISO();
        set({
          warranties: state.warranties.map((w) =>
            w.id !== id ? w : { ...w, status: 'Rejected', rejectionReason: reason.trim() || 'Rejected by service desk', updatedAt: ts },
          ),
          notifications: [
            {
              id: `notif-${Date.now()}`,
              customerId: target.customerId,
              title: `Warranty Review Update — ${target.id}`,
              message: `Your warranty request for ${target.serialNumber} could not be approved: ${reason.trim() || 'Verification failed'}.`,
              category: 'warranty',
              referenceId: target.id,
              read: false,
              createdAt: ts,
            },
            ...state.notifications,
          ],
          activityLog: [
            {
              id: `act-${Date.now()}`,
              actor,
              role,
              action: `Rejected warranty ${target.id}`,
              entityType: 'warranty',
              entityId: target.id,
              createdAt: ts,
            },
            ...state.activityLog,
          ],
        });
      },

      // ---------- Service Requests ----------
      createServiceRequest: (input) => {
        const state = get();
        const customer = state.customers.find((c) => c.id === input.customerId);
        const product = state.products.find((p) => p.id === input.productId);
        if (!customer || !product) throw new Error('Customer or product missing');
        const ts = nowISO();
        const seq = 201 + state.serviceRequests.length;
        const req: ServiceRequest = {
          id: `SRV-2026-${seq}`,
          customerId: customer.id,
          customerName: customer.name,
          customerPhone: customer.phone,
          productId: product.id,
          productName: product.name,
          serialNumber: input.serialNumber.trim().toUpperCase(),
          issueType: input.issueType,
          description: input.description.trim(),
          priority: input.priority,
          status: 'Open',
          photos: input.photos,
          timeline: [
            { status: 'Open', remark: 'Service request submitted via Customer App.', by: customer.name, at: ts },
          ],
          createdAt: ts,
          updatedAt: ts,
        };
        set({
          serviceRequests: [req, ...state.serviceRequests],
          activityLog: [
            {
              id: `act-${Date.now()}`,
              actor: customer.name,
              role: 'Customer',
              action: `Raised service ticket ${req.id} (${req.issueType})`,
              entityType: 'service',
              entityId: req.id,
              createdAt: ts,
            },
            ...state.activityLog,
          ],
        });
        return req;
      },

      updateServiceRequest: ({ id, status, assignedTo, priority, remark }) => {
        const state = get();
        const target = state.serviceRequests.find((r) => r.id === id);
        if (!target) return;
        const actor = state.adminSession?.name || 'Service Desk';
        const role = state.adminSession?.roleLabel || 'Service';
        const ts = nowISO();
        const nextStatus = status ?? target.status;
        const nextAssigned = assignedTo !== undefined ? assignedTo : target.assignedTo;
        const entryRemark =
          remark?.trim() ||
          (status && status !== target.status
            ? `Status changed to ${status}`
            : assignedTo
              ? `Assigned to ${assignedTo}`
              : 'Ticket details updated');

        set({
          serviceRequests: state.serviceRequests.map((r) =>
            r.id !== id
              ? r
              : {
                  ...r,
                  status: nextStatus,
                  assignedTo: nextAssigned,
                  priority: priority ?? r.priority,
                  updatedAt: ts,
                  timeline: [...r.timeline, { status: nextStatus, remark: entryRemark, by: actor, at: ts }],
                },
          ),
          notifications: [
            {
              id: `notif-${Date.now()}`,
              customerId: target.customerId,
              title: `Service Ticket ${target.id}: ${nextStatus}`,
              message: `${target.productName} — ${entryRemark}`,
              category: 'service',
              referenceId: target.id,
              read: false,
              createdAt: ts,
            },
            ...state.notifications,
          ],
          activityLog: [
            {
              id: `act-${Date.now()}`,
              actor,
              role,
              action: `Service ${id} → ${nextStatus}${nextAssigned ? ` (${nextAssigned})` : ''}`,
              entityType: 'service',
              entityId: id,
              createdAt: ts,
            },
            ...state.activityLog,
          ],
        });
      },

      // ---------- Notifications ----------
      markNotificationRead: (id) =>
        set((s) => ({
          notifications: s.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
        })),

      markAllNotificationsRead: (customerId) =>
        set((s) => ({
          notifications: s.notifications.map((n) => (n.customerId === customerId ? { ...n, read: true } : n)),
        })),

      // ---------- CMS ----------
      upsertBanner: (banner) =>
        set((s) => {
          const exists = s.cms.banners.some((b) => b.id === banner.id);
          const banners = exists
            ? s.cms.banners.map((b) => (b.id === banner.id ? banner : b))
            : [...s.cms.banners, banner];
          return {
            cms: { ...s.cms, banners: banners.sort((a, b) => a.order - b.order) },
            activityLog: [
              {
                id: `act-${Date.now()}`,
                actor: s.adminSession?.name || 'Admin',
                role: s.adminSession?.roleLabel || 'Admin',
                action: `${exists ? 'Updated' : 'Added'} banner "${banner.title}"`,
                entityType: 'cms',
                entityId: banner.id,
                createdAt: nowISO(),
              },
              ...s.activityLog,
            ],
          };
        }),

      deleteBanner: (id) =>
        set((s) => ({ cms: { ...s.cms, banners: s.cms.banners.filter((b) => b.id !== id) } })),

      upsertTestimonial: (item) =>
        set((s) => {
          const exists = s.cms.testimonials.some((t) => t.id === item.id);
          return {
            cms: {
              ...s.cms,
              testimonials: exists
                ? s.cms.testimonials.map((t) => (t.id === item.id ? item : t))
                : [item, ...s.cms.testimonials],
            },
          };
        }),

      deleteTestimonial: (id) =>
        set((s) => ({ cms: { ...s.cms, testimonials: s.cms.testimonials.filter((t) => t.id !== id) } })),

      upsertFaq: (item) =>
        set((s) => {
          const exists = s.cms.faqs.some((f) => f.id === item.id);
          const faqs = exists ? s.cms.faqs.map((f) => (f.id === item.id ? item : f)) : [...s.cms.faqs, item];
          return { cms: { ...s.cms, faqs: faqs.sort((a, b) => a.order - b.order) } };
        }),

      deleteFaq: (id) =>
        set((s) => ({ cms: { ...s.cms, faqs: s.cms.faqs.filter((f) => f.id !== id) } })),

      upsertGalleryItem: (item) =>
        set((s) => {
          const exists = s.cms.gallery.some((g) => g.id === item.id);
          return {
            cms: {
              ...s.cms,
              gallery: exists ? s.cms.gallery.map((g) => (g.id === item.id ? item : g)) : [item, ...s.cms.gallery],
            },
          };
        }),

      deleteGalleryItem: (id) =>
        set((s) => ({ cms: { ...s.cms, gallery: s.cms.gallery.filter((g) => g.id !== id) } })),

      updateShowroom: (showroom) => set((s) => ({ cms: { ...s.cms, showroom } })),

      updatePolicy: (policy) =>
        set((s) => ({
          cms: {
            ...s.cms,
            policies: s.cms.policies.map((p) => (p.slug === policy.slug ? { ...policy, updatedAt: nowISO() } : p)),
          },
        })),

      // ---------- Settings & Reset ----------
      updateSettings: (patch) =>
        set((s) => ({
          settings: { ...s.settings, ...patch },
          activityLog: [
            {
              id: `act-${Date.now()}`,
              actor: s.adminSession?.name || 'Admin',
              role: s.adminSession?.roleLabel || 'Admin',
              action: 'Updated company & tax settings',
              entityType: 'settings',
              createdAt: nowISO(),
            },
            ...s.activityLog,
          ],
        })),

      toggleStaffActive: (staffId) =>
        set((s) => ({
          staff: s.staff.map((u) => (u.id === staffId ? { ...u, active: !u.active } : u)),
        })),

      resetDemoData: () => {
        set({
          ...initialDataSlice(),
          customerSessionId: INITIAL_CUSTOMERS[0].id,
        });
        get().pushToast({
          type: 'success',
          title: 'Demo data reset',
          description: 'All products, bookings, customers, warranties, and tickets restored to sample defaults.',
        });
      },
    }),
    {
      name: STORE_STORAGE_KEY,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => {
        // Persist all domain + session data; exclude ephemeral toasts
        const { toasts, ...persisted } = state;
        return persisted;
      },
    },
  ),
);

// Cross-tab synchronization via localStorage 'storage' event
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (event) => {
    if (event.key === STORE_STORAGE_KEY && event.newValue) {
      useAppStore.persist.rehydrate();
    }
  });
}
