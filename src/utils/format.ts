export function formatINR(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Math.round(safe));
}

export function formatINRCompact(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  if (safe >= 10000000) return `₹${(safe / 10000000).toFixed(2)} Cr`;
  if (safe >= 100000) return `₹${(safe / 100000).toFixed(2)} L`;
  if (safe >= 1000) return `₹${(safe / 1000).toFixed(1)}k`;
  return formatINR(safe);
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function formatDate(dateInput?: string | Date | null): string {
  if (!dateInput) return '—';
  const d = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
  if (Number.isNaN(d.getTime())) return '—';
  const day = String(d.getDate()).padStart(2, '0');
  const mon = MONTHS[d.getMonth()];
  const year = d.getFullYear();
  return `${day} ${mon} ${year}`;
}

export function formatDateTime(dateInput?: string | Date | null): string {
  if (!dateInput) return '—';
  const d = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
  if (Number.isNaN(d.getTime())) return '—';
  const hours = d.getHours();
  const mins = String(d.getMinutes()).padStart(2, '0');
  const ampm = hours >= 12 ? 'PM' : 'AM';
  const hr12 = hours % 12 || 12;
  return `${formatDate(d)}, ${hr12}:${mins} ${ampm}`;
}

export function addMonthsISO(dateInput: string, months: number): string {
  const d = new Date(dateInput);
  if (Number.isNaN(d.getTime())) return new Date().toISOString();
  d.setMonth(d.getMonth() + months);
  return d.toISOString();
}

export function addDaysISO(dateInput: string | Date, days: number): string {
  const d = typeof dateInput === 'string' ? new Date(dateInput) : new Date(dateInput);
  d.setDate(d.getDate() + days);
  return d.toISOString();
}

export function generateId(prefix: string): string {
  const num = Math.floor(1000 + Math.random() * 9000);
  const ts = String(Date.now()).slice(-4);
  return `${prefix}-${ts}${num}`.slice(0, prefix.length + 7);
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function computeGstBreakdown(grossTotal: number, gstRate: number) {
  const safeGross = Math.round(grossTotal);
  const divisor = 1 + gstRate / 100;
  const subtotal = Math.round((safeGross / divisor) * 100) / 100;
  const gstAmount = Math.round((safeGross - subtotal) * 100) / 100;
  return { subtotal, gstAmount, totalAmount: safeGross };
}

export function cn(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(' ');
}

export function whatsappUrl(phone: string, text: string): string {
  const digits = phone.replace(/\D/g, '');
  const normalized = digits.length === 10 ? `91${digits}` : digits;
  return `https://wa.me/${normalized}?text=${encodeURIComponent(text)}`;
}
