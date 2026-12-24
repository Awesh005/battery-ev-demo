export type ProductCategory = 'scooter' | 'battery';

export type AdminRole = 'super_admin' | 'sales' | 'service' | 'accounts';

export type BookingStatus =
  | 'Pending'
  | 'Confirmed'
  | 'Packed'
  | 'Dispatched'
  | 'Delivered'
  | 'Cancelled';

export type PaymentStatus = 'Pending' | 'Partial' | 'Paid' | 'Refunded';

export type PaymentMode = 'UPI (Demo)' | 'Card (Demo)' | 'Net Banking (Demo)' | 'Cash (Showroom)' | 'Bank Transfer';

export type EnquiryStatus = 'New' | 'In Follow-up' | 'Converted' | 'Closed';

export type WarrantyStatus = 'Pending' | 'Approved' | 'Rejected' | 'Expired';

export type ServiceStatus = 'Open' | 'Assigned' | 'In Progress' | 'Resolved' | 'Closed';

export type ServicePriority = 'Low' | 'Medium' | 'High';

export interface ProductVariant {
  id: string;
  name: string;
  colorHex: string;
  sku: string;
  stockQty: number;
  lowStockThreshold: number;
  priceDelta: number;
}

export interface ProductSpecs {
  rangeKm?: number;
  topSpeedKmph?: number;
  motorPower?: string;
  batteryCapacity: string; // e.g., "2.88 kWh" or "48V 30Ah (1.44 kWh)"
  voltageV?: number;
  capacityAh?: number;
  chargingTimeHours: number;
  weightKg: number;
  payloadKg?: number;
  chemistry?: string;
  cycleLife?: string;
  brakes?: string;
  wheelSize?: string;
  bmsProtection?: string;
  dimensions?: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  category: ProductCategory;
  illustrationKey:
    | 'sigma-volt'
    | 'sigma-sprint'
    | 'sigma-city'
    | 'sigma-cargo'
    | 'bat-48-30'
    | 'bat-60-30'
    | 'bat-60-40'
    | 'bat-72-40';
  shortTagline: string;
  description: string;
  price: number;
  offerPrice: number;
  bookingAmount: number;
  warrantyMonths: number;
  gstRate: number;
  hsnCode: string;
  featured: boolean;
  published: boolean;
  images: string[]; // custom uploaded compressed data URLs (optional; SVG fallback always available)
  variants: ProductVariant[];
  specs: ProductSpecs;
  highlights: string[];
  createdAt: string;
  updatedAt: string;
}

export interface CustomerAddress {
  id: string;
  label: string;
  line1: string;
  city: string;
  state: string;
  pincode: string;
  isDefault?: boolean;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  email: string;
  city: string;
  state: string;
  pincode: string;
  address: string;
  addresses: CustomerAddress[];
  source: 'website' | 'app' | 'admin' | 'showroom';
  createdAt: string;
}

export interface Booking {
  id: string; // e.g., BK-2026-1041
  invoiceNo: string; // e.g., EVS/26-27/1041
  customerId: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  deliveryAddress: string;
  deliveryCity: string;
  deliveryState: string;
  deliveryPincode: string;
  productId: string;
  productName: string;
  productCategory: ProductCategory;
  variantId: string;
  variantName: string;
  variantColorHex: string;
  sku: string;
  quantity: number;
  unitPrice: number; // offer price + priceDelta (GST-inclusive or base — we store clearly)
  subtotal: number; // taxable value before GST
  gstRate: number;
  gstAmount: number;
  totalAmount: number; // payable total including GST
  bookingOption: 'full' | 'advance';
  paidAmount: number;
  balanceAmount: number;
  paymentStatus: PaymentStatus;
  status: BookingStatus;
  source: 'website' | 'app' | 'admin';
  serialNumber?: string;
  expectedDeliveryDate: string;
  notes?: string;
  statusHistory: { status: BookingStatus; at: string; note: string; by: string }[];
  createdAt: string;
  updatedAt: string;
}

export interface Payment {
  id: string; // e.g., PAY-2026-0041
  receiptNo: string;
  bookingId: string;
  customerId: string;
  customerName: string;
  type: 'Advance' | 'Balance' | 'Full' | 'Refund';
  amount: number;
  mode: PaymentMode;
  referenceNo: string;
  status: 'Success' | 'Failed' | 'Refunded';
  notes?: string;
  createdAt: string;
}

export interface EnquiryNote {
  id: string;
  text: string;
  by: string;
  at: string;
}

export interface Enquiry {
  id: string;
  name: string;
  phone: string;
  email: string;
  city: string;
  productId?: string;
  productName?: string;
  message: string;
  status: EnquiryStatus;
  assignedTo?: string;
  source: 'website' | 'whatsapp' | 'app' | 'showroom';
  notes: EnquiryNote[];
  createdAt: string;
  updatedAt: string;
}

export interface WarrantyRegistration {
  id: string; // e.g., WRT-2026-0015
  certificateNo: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  productId: string;
  productName: string;
  variantName: string;
  serialNumber: string;
  purchaseDate: string;
  invoiceNo?: string;
  warrantyMonths: number;
  startDate?: string;
  expiryDate?: string;
  status: WarrantyStatus;
  rejectionReason?: string;
  approvedBy?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ServiceTimelineEntry {
  status: ServiceStatus;
  remark: string;
  by: string;
  at: string;
}

export interface ServiceRequest {
  id: string; // e.g., SRV-2026-0012
  customerId: string;
  customerName: string;
  customerPhone: string;
  productId: string;
  productName: string;
  serialNumber: string;
  issueType: string;
  description: string;
  priority: ServicePriority;
  status: ServiceStatus;
  assignedTo?: string;
  photos: string[]; // compressed data URLs
  timeline: ServiceTimelineEntry[];
  createdAt: string;
  updatedAt: string;
}

export interface StockLedgerEntry {
  id: string;
  productId: string;
  productName: string;
  variantId: string;
  variantName: string;
  sku: string;
  type: 'IN' | 'OUT' | 'ADJUST';
  quantity: number;
  balanceAfter: number;
  reason: string;
  referenceId?: string;
  by: string;
  createdAt: string;
}

export interface Banner {
  id: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  ctaLink: string;
  secondaryCtaLabel?: string;
  secondaryCtaLink?: string;
  productKey: Product['illustrationKey'];
  accentHex: string;
  active: boolean;
  order: number;
}

export interface Testimonial {
  id: string;
  name: string;
  role: string;
  city: string;
  productName: string;
  rating: number;
  quote: string;
  active: boolean;
}

export interface FaqItem {
  id: string;
  category: 'Scooters' | 'Batteries' | 'Booking & Payment' | 'Warranty & Service';
  question: string;
  answer: string;
  order: number;
}

export interface GalleryItem {
  id: string;
  title: string;
  caption: string;
  imageUrl?: string;
  illustrationKey?: Product['illustrationKey'];
  accentHex: string;
}

export interface PolicyPageContent {
  slug: 'privacy' | 'terms' | 'refund';
  title: string;
  updatedAt: string;
  sections: { heading: string; body: string }[];
}

export interface ShowroomInfo {
  name: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  phone: string;
  whatsapp: string;
  email: string;
  hours: string;
  mapLabel: string;
}

export interface CmsContent {
  banners: Banner[];
  testimonials: Testimonial[];
  faqs: FaqItem[];
  gallery: GalleryItem[];
  showroom: ShowroomInfo;
  policies: PolicyPageContent[];
}

export interface CompanySettings {
  companyName: string;
  legalName: string;
  developerName: string;
  tagline: string;
  logoUrl?: string;
  gstin: string;
  cin: string;
  pan: string;
  defaultGstScooter: number;
  defaultGstBattery: number;
  defaultBookingAmountScooter: number;
  defaultBookingAmountBattery: number;
  supportPhone: string;
  supportWhatsapp: string;
  supportEmail: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  seoTitle: string;
  seoDescription: string;
  bankNote: string;
}

export interface StaffUser {
  id: string;
  name: string;
  email: string;
  password: string; // DEMO ONLY - never store plaintext passwords in production
  role: AdminRole;
  roleLabel: string;
  phone: string;
  active: boolean;
}

export interface AppNotification {
  id: string;
  customerId: string;
  title: string;
  message: string;
  category: 'booking' | 'warranty' | 'service' | 'payment' | 'promo';
  referenceId?: string;
  read: boolean;
  createdAt: string;
}

export interface ActivityLogEntry {
  id: string;
  actor: string;
  role: string;
  action: string;
  entityType: 'booking' | 'enquiry' | 'warranty' | 'service' | 'payment' | 'product' | 'stock' | 'cms' | 'settings' | 'customer';
  entityId?: string;
  createdAt: string;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  title: string;
  description?: string;
}
