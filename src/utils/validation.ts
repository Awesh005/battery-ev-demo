import { z } from 'zod';

export const phoneSchema = z
  .string()
  .trim()
  .regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit Indian mobile number');

export const pincodeSchema = z
  .string()
  .trim()
  .regex(/^\d{6}$/, 'Enter a valid 6-digit pincode');

export const bookingCustomerSchema = z.object({
  customerName: z.string().trim().min(2, 'Enter your full name').max(80),
  customerPhone: phoneSchema,
  customerEmail: z.string().trim().email('Enter a valid email address'),
  deliveryAddress: z.string().trim().min(8, 'Enter complete street address').max(200),
  deliveryCity: z.string().trim().min(2, 'Enter city').max(60),
  deliveryState: z.string().trim().min(2, 'Enter state').max(60),
  deliveryPincode: pincodeSchema,
  notes: z.string().max(300).optional(),
});

export const enquirySchema = z.object({
  name: z.string().trim().min(2, 'Enter your name').max(80),
  phone: phoneSchema,
  email: z.string().trim().email('Enter a valid email').or(z.literal('')),
  city: z.string().trim().min(2, 'Enter your city').max(60),
  productId: z.string().optional(),
  message: z.string().trim().min(10, 'Write at least 10 characters about your requirement').max(600),
});

export const warrantySchema = z.object({
  productId: z.string().min(1, 'Select a product'),
  variantName: z.string().trim().min(1, 'Select a variant'),
  serialNumber: z
    .string()
    .trim()
    .min(6, 'Enter valid serial / battery number (min 6 characters)')
    .max(40),
  purchaseDate: z.string().min(1, 'Select purchase date'),
  invoiceNo: z.string().trim().max(40).optional(),
});

export const serviceRequestSchema = z.object({
  productId: z.string().min(1, 'Select a product'),
  serialNumber: z.string().trim().min(4, 'Enter serial number').max(40),
  issueType: z.string().min(1, 'Select issue category'),
  priority: z.enum(['Low', 'Medium', 'High']),
  description: z.string().trim().min(12, 'Describe the issue in at least 12 characters').max(800),
});

export const profileSchema = z.object({
  name: z.string().trim().min(2, 'Enter your name').max(80),
  email: z.string().trim().email('Enter a valid email'),
  city: z.string().trim().min(2, 'Enter city').max(60),
  state: z.string().trim().min(2, 'Enter state').max(60),
  pincode: pincodeSchema,
  address: z.string().trim().min(6, 'Enter address').max(200),
});
