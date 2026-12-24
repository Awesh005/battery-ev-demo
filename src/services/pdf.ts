import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import type { Booking, CompanySettings, Payment, WarrantyRegistration } from '../types';
import { formatDate, formatDateTime, formatINR } from '../utils/format';

function drawBrandHeader(doc: jsPDF, settings: CompanySettings, docTitle: string, docSubtitle: string) {
  // Deep navy banner
  doc.setFillColor(11, 27, 58);
  doc.rect(0, 0, 210, 34, 'F');

  // Electric green accent bar
  doc.setFillColor(34, 197, 94);
  doc.rect(0, 34, 210, 2.5, 'F');

  // Brand mark
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text(settings.companyName, 14, 16);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(203, 213, 225);
  doc.text(settings.legalName, 14, 22);
  doc.text(`${settings.address}, ${settings.city}, ${settings.state} - ${settings.pincode}`, 14, 27);
  doc.text(`GSTIN: ${settings.gstin}  |  ${settings.supportPhone}  |  ${settings.supportEmail}`, 14, 31.5);

  // Right title
  doc.setTextColor(34, 197, 94);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text(docTitle.toUpperCase(), 196, 17, { align: 'right' });

  doc.setTextColor(226, 232, 240);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text(docSubtitle, 196, 24, { align: 'right' });

  doc.setTextColor(15, 23, 42);
}

function drawFooter(doc: jsPDF, settings: CompanySettings) {
  const pageHeight = doc.internal.pageSize.getHeight();
  doc.setDrawColor(226, 232, 240);
  doc.line(14, pageHeight - 18, 196, pageHeight - 18);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(100, 116, 139);
  doc.text(
    `DEMO DOCUMENT — ${settings.bankNote} | Developed by ${settings.developerName}`,
    105,
    pageHeight - 12,
    { align: 'center' },
  );
  doc.text(`Generated on ${formatDateTime(new Date())}`, 105, pageHeight - 7.5, { align: 'center' });
}

export function downloadInvoicePDF(booking: Booking, settings: CompanySettings) {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  drawBrandHeader(doc, settings, 'GST Tax Invoice', `Invoice: ${booking.invoiceNo}`);

  // Meta grid
  doc.setFontSize(9.5);
  doc.setFont('helvetica', 'bold');
  doc.text('Billed To', 14, 46);
  doc.text('Booking & Invoice Details', 120, 46);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(51, 65, 85);
  doc.text(booking.customerName, 14, 52);
  doc.text(booking.deliveryAddress, 14, 57, { maxWidth: 92 });
  doc.text(`${booking.deliveryCity}, ${booking.deliveryState} - ${booking.deliveryPincode}`, 14, 67);
  doc.text(`Phone: ${booking.customerPhone}`, 14, 72);
  doc.text(`Email: ${booking.customerEmail}`, 14, 77);

  doc.text(`Invoice Date: ${formatDate(booking.createdAt)}`, 120, 52);
  doc.text(`Booking ID: ${booking.id}`, 120, 57);
  doc.text(`Order Status: ${booking.status}`, 120, 62);
  doc.text(`Payment Status: ${booking.paymentStatus}`, 120, 67);
  doc.text(`Serial No: ${booking.serialNumber || 'To be assigned'}`, 120, 72);
  doc.text(`Est. Delivery: ${formatDate(booking.expectedDeliveryDate)}`, 120, 77);

  const cgst = booking.gstAmount / 2;
  const sgst = booking.gstAmount / 2;

  autoTable(doc, {
    startY: 86,
    head: [['Description', 'Variant / SKU', 'Qty', 'Taxable Value', 'GST Rate', 'Line Total']],
    body: [
      [
        booking.productName,
        `${booking.variantName}\n${booking.sku}`,
        String(booking.quantity),
        formatINR(booking.subtotal),
        `${booking.gstRate}%`,
        formatINR(booking.totalAmount),
      ],
    ],
    theme: 'grid',
    headStyles: { fillColor: [11, 27, 58], textColor: 255, fontSize: 8.5 },
    bodyStyles: { fontSize: 9, textColor: [15, 23, 42] },
    columnStyles: {
      2: { halign: 'center' },
      3: { halign: 'right' },
      4: { halign: 'center' },
      5: { halign: 'right', fontStyle: 'bold' },
    },
  });

  const afterTableY = (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? 120;

  // Tax Summary box
  autoTable(doc, {
    startY: afterTableY + 8,
    margin: { left: 112 },
    body: [
      ['Taxable Value', formatINR(booking.subtotal)],
      [`CGST (${booking.gstRate / 2}%)`, formatINR(cgst)],
      [`SGST (${booking.gstRate / 2}%)`, formatINR(sgst)],
      ['Grand Total (Incl. GST)', formatINR(booking.totalAmount)],
      ['Amount Paid', formatINR(booking.paidAmount)],
      ['Balance Due', formatINR(booking.balanceAmount)],
    ],
    theme: 'plain',
    styles: { fontSize: 9, cellPadding: 2.2 },
    columnStyles: {
      0: { textColor: [71, 85, 105] },
      1: { halign: 'right', fontStyle: 'bold', textColor: [15, 23, 42] },
    },
  });

  drawFooter(doc, settings);
  doc.save(`Invoice_${booking.invoiceNo.replace(/\//g, '-')}.pdf`);
}

export function downloadBookingSlipPDF(booking: Booking, settings: CompanySettings) {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  drawBrandHeader(doc, settings, 'Booking Slip', `Booking ID: ${booking.id}`);

  autoTable(doc, {
    startY: 46,
    head: [['Field', 'Details']],
    body: [
      ['Booking ID', booking.id],
      ['Invoice Reference', booking.invoiceNo],
      ['Booking Date', formatDateTime(booking.createdAt)],
      ['Customer Name', booking.customerName],
      ['Mobile / Email', `${booking.customerPhone}  |  ${booking.customerEmail}`],
      ['Delivery Address', `${booking.deliveryAddress}, ${booking.deliveryCity}, ${booking.deliveryState} - ${booking.deliveryPincode}`],
      ['Product', `${booking.productName} (${booking.variantName})`],
      ['SKU / Quantity', `${booking.sku}  ×  ${booking.quantity}`],
      ['Payment Option', booking.bookingOption === 'full' ? 'Full Payment' : 'Booking Deposit (Advance)'],
      ['Total Amount (Incl. GST)', formatINR(booking.totalAmount)],
      ['Paid Amount', formatINR(booking.paidAmount)],
      ['Balance Due', formatINR(booking.balanceAmount)],
      ['Booking Status', booking.status],
      ['Expected Delivery', formatDate(booking.expectedDeliveryDate)],
    ],
    theme: 'striped',
    headStyles: { fillColor: [11, 27, 58], textColor: 255 },
    columnStyles: { 0: { cellWidth: 62, fontStyle: 'bold' } },
  });

  drawFooter(doc, settings);
  doc.save(`Booking_Slip_${booking.id}.pdf`);
}

export function downloadReceiptPDF(payment: Payment, booking: Booking | undefined, settings: CompanySettings) {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  drawBrandHeader(doc, settings, 'Payment Receipt', `Receipt: ${payment.receiptNo}`);

  // Highlight paid box
  doc.setFillColor(240, 253, 244);
  doc.setDrawColor(34, 197, 94);
  doc.roundedRect(14, 46, 182, 26, 3, 3, 'FD');
  doc.setFontSize(9);
  doc.setTextColor(21, 128, 61);
  doc.text(`PAYMENT ${payment.status.toUpperCase()} (DEMO MODE)`, 22, 55);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(19);
  doc.setTextColor(11, 27, 58);
  doc.text(formatINR(payment.amount), 22, 65);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(71, 85, 105);
  doc.text(`Ref: ${payment.referenceNo}`, 188, 62, { align: 'right' });

  autoTable(doc, {
    startY: 82,
    head: [['Receipt Field', 'Value']],
    body: [
      ['Receipt Number', payment.receiptNo],
      ['Payment ID', payment.id],
      ['Date & Time', formatDateTime(payment.createdAt)],
      ['Customer Name', payment.customerName],
      ['Booking Reference', payment.bookingId],
      ['Product', booking ? `${booking.productName} (${booking.variantName})` : 'EV SIGMA Order'],
      ['Payment Type', payment.type],
      ['Mode', payment.mode],
      ['Amount', formatINR(payment.amount)],
      ['Status', payment.status],
      ['Notes', payment.notes || 'Simulated payment recorded in demo platform.'],
    ],
    theme: 'grid',
    headStyles: { fillColor: [11, 27, 58], textColor: 255 },
    columnStyles: { 0: { cellWidth: 62, fontStyle: 'bold' } },
  });

  drawFooter(doc, settings);
  doc.save(`Receipt_${payment.receiptNo.replace(/\//g, '-')}.pdf`);
}

export function downloadWarrantyCertificatePDF(warranty: WarrantyRegistration, settings: CompanySettings) {
  const doc = new jsPDF({ unit: 'mm', format: 'a4', orientation: 'landscape' });
  const w = doc.internal.pageSize.getWidth();
  const h = doc.internal.pageSize.getHeight();

  // Elegant border frame
  doc.setFillColor(247, 249, 252);
  doc.rect(0, 0, w, h, 'F');
  doc.setDrawColor(11, 27, 58);
  doc.setLineWidth(2.4);
  doc.rect(10, 10, w - 20, h - 20);
  doc.setDrawColor(34, 197, 94);
  doc.setLineWidth(0.8);
  doc.rect(13.5, 13.5, w - 27, h - 27);

  // Header strip
  doc.setFillColor(11, 27, 58);
  doc.rect(13.5, 13.5, w - 27, 32, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.text(settings.companyName, 26, 30);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(203, 213, 225);
  doc.text(settings.legalName, 26, 38);

  doc.setTextColor(34, 197, 94);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text('DIGITAL WARRANTY CERTIFICATE', w - 26, 30, { align: 'right' });
  doc.setTextColor(226, 232, 240);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.text(`Certificate No: ${warranty.certificateNo}`, w - 26, 38, { align: 'right' });

  // Title & Recipient
  doc.setTextColor(100, 116, 139);
  doc.setFontSize(11);
  doc.text('THIS CERTIFIES WARRANTY COVERAGE FOR', w / 2, 62, { align: 'center' });

  doc.setTextColor(11, 27, 58);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(26);
  doc.text(warranty.customerName, w / 2, 75, { align: 'center' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);
  doc.setTextColor(51, 65, 85);
  doc.text(`${warranty.productName} — ${warranty.variantName}`, w / 2, 85, { align: 'center' });

  // Details table
  autoTable(doc, {
    startY: 96,
    margin: { left: 32, right: 32 },
    body: [
      ['Registration ID', warranty.id, 'Serial / Battery No', warranty.serialNumber],
      ['Customer Phone', warranty.customerPhone, 'Invoice Reference', warranty.invoiceNo || '—'],
      ['Purchase Date', formatDate(warranty.purchaseDate), 'Warranty Period', `${warranty.warrantyMonths} Months`],
      ['Coverage Start', formatDate(warranty.startDate), 'Coverage Expiry', formatDate(warranty.expiryDate)],
      ['Status', warranty.status, 'Approved By', warranty.approvedBy || 'Pending Review'],
    ],
    theme: 'grid',
    styles: { fontSize: 10, cellPadding: 4.5, textColor: [15, 23, 42] },
    columnStyles: {
      0: { fontStyle: 'bold', fillColor: [238, 242, 249], cellWidth: 46 },
      2: { fontStyle: 'bold', fillColor: [238, 242, 249], cellWidth: 48 },
    },
  });

  // Footer signature line
  doc.setFontSize(8.5);
  doc.setTextColor(71, 85, 105);
  doc.text('Authorized Digital Signatory — EV SIGMA Service Desk', w - 34, h - 32, { align: 'right' });
  doc.setDrawColor(148, 163, 184);
  doc.line(w - 110, h - 37, w - 34, h - 37);

  doc.text(
    `Sample Certificate (Demo Mode)  |  ${settings.supportPhone}  |  ${settings.supportEmail}  |  Built by ${settings.developerName}`,
    w / 2,
    h - 20,
    { align: 'center' },
  );

  doc.save(`Warranty_Certificate_${warranty.certificateNo}.pdf`);
}

export function downloadReportPDF(
  title: string,
  headers: string[],
  rows: (string | number)[][],
  settings: CompanySettings,
  summaryNote?: string,
) {
  const doc = new jsPDF({ unit: 'mm', format: 'a4', orientation: headers.length > 6 ? 'landscape' : 'portrait' });
  const w = doc.internal.pageSize.getWidth();
  doc.setFillColor(11, 27, 58);
  doc.rect(0, 0, w, 26, 'F');
  doc.setFillColor(34, 197, 94);
  doc.rect(0, 26, w, 2, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  doc.text(`${settings.companyName} — ${title}`, 14, 14);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(203, 213, 225);
  doc.text(`Generated ${formatDateTime(new Date())}  |  Sample demo data`, 14, 21);

  let startY = 34;
  if (summaryNote) {
    doc.setTextColor(51, 65, 85);
    doc.setFontSize(9.5);
    doc.text(summaryNote, 14, 34);
    startY = 40;
  }

  autoTable(doc, {
    startY,
    head: [headers],
    body: rows.map((r) => r.map((c) => String(c))),
    theme: 'striped',
    headStyles: { fillColor: [11, 27, 58], textColor: 255, fontSize: 8 },
    bodyStyles: { fontSize: 7.8, textColor: [15, 23, 42] },
    margin: { left: 10, right: 10 },
  });

  doc.save(`${title.replace(/[^a-zA-Z0-9]+/g, '_')}.pdf`);
}
