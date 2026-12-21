import { prisma } from "./prisma";

export async function generateInvoiceNumber(prefix = "INV"): Promise<string> {
  const year = new Date().getFullYear();
  const count = await prisma.invoice.count();
  const base = `${prefix.toUpperCase().replace(/[^A-Z0-9]/g, "") || "INV"}-${year}`;
  for (let offset = 1; offset <= 50; offset++) {
    const candidate = `${base}-${String(count + offset).padStart(4, "0")}`;
    const existing = await prisma.invoice.findUnique({
      where: { invoiceNumber: candidate },
      select: { id: true },
    });
    if (!existing) return candidate;
  }
  return `${base}-${Date.now().toString().slice(-6)}`;
}

export async function ensureInvoiceForBooking(bookingId: string) {
  const existing = await prisma.invoice.findUnique({
    where: { bookingId },
    include: { payments: true },
  });
  if (existing) return existing;

  const [booking, settings] = await Promise.all([
    prisma.booking.findUnique({ where: { id: bookingId } }),
    prisma.siteSetting.findUnique({ where: { id: 1 } }),
  ]);
  if (!booking) return null;

  const taxEnabled = settings?.taxEnabled ?? true;
  const taxRate = taxEnabled ? settings?.taxRatePercent ?? 18 : 0;
  const subtotal = booking.servicePrice;
  const taxAmount = Math.round((subtotal * taxRate) / 100);
  const totalAmount = subtotal + taxAmount;
  const invoiceNumber = await generateInvoiceNumber(settings?.invoicePrefix ?? "INV");

  return prisma.invoice.create({
    data: {
      invoiceNumber,
      bookingId: booking.id,
      customerId: booking.customerId,
      subtotal,
      taxRate,
      taxAmount,
      discountAmount: 0,
      totalAmount,
      status: booking.status === "CANCELLED" ? "VOID" : "UNPAID",
      notes: settings?.invoiceTerms ?? null,
    },
    include: { payments: true },
  });
}

export async function recalculateInvoiceStatus(invoiceId: string) {
  const invoice = await prisma.invoice.findUnique({
    where: { id: invoiceId },
    include: { payments: true },
  });
  if (!invoice) return null;

  const paidSum = invoice.payments
    .filter((p) => p.status === "COMPLETED")
    .reduce((sum, p) => sum + p.amount, 0);
  const refundedSum = invoice.payments
    .filter((p) => p.status === "REFUNDED")
    .reduce((sum, p) => sum + p.amount, 0);

  let nextInvoiceStatus = invoice.status;
  let nextBookingPaymentStatus = "UNPAID";

  if (invoice.status === "VOID") {
    nextBookingPaymentStatus = refundedSum > 0 ? "REFUNDED" : "UNPAID";
  } else if (refundedSum > 0 && paidSum === 0) {
    nextInvoiceStatus = "VOID";
    nextBookingPaymentStatus = "REFUNDED";
  } else if (paidSum >= invoice.totalAmount && invoice.totalAmount > 0) {
    nextInvoiceStatus = "PAID";
    nextBookingPaymentStatus = "PAID";
  } else if (paidSum > 0) {
    nextInvoiceStatus = "PARTIAL";
    nextBookingPaymentStatus = "PARTIAL";
  } else {
    nextInvoiceStatus = "UNPAID";
    nextBookingPaymentStatus = "UNPAID";
  }

  const [updatedInvoice] = await prisma.$transaction([
    prisma.invoice.update({
      where: { id: invoice.id },
      data: { status: nextInvoiceStatus },
      include: { payments: true },
    }),
    prisma.booking.update({
      where: { id: invoice.bookingId },
      data: { paymentStatus: nextBookingPaymentStatus },
    }),
  ]);

  return updatedInvoice;
}
