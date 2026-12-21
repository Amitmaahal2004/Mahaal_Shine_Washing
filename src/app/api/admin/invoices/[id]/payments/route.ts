import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAnyPermission } from "@/lib/auth";
import { recordPaymentSchema } from "@/lib/validation";
import { recalculateInvoiceStatus } from "@/lib/billing";
import { writeAuditLog } from "@/lib/audit";
import { csrfForbiddenResponse, jsonError, verifySameOrigin } from "@/lib/security";

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!verifySameOrigin(req)) return csrfForbiddenResponse();
  const { user, error } = await requireAnyPermission(["invoices.manage", "financial_data.manage", "invoices.edit"]);
  if (error) return error;

  try {
    const { id: invoiceId } = await context.params;
    const body = await req.json();
    const parsed = recordPaymentSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid payment details." },
        { status: 400 }
      );
    }

    const invoice = await prisma.invoice.findUnique({ where: { id: invoiceId } });
    if (!invoice) return NextResponse.json({ error: "Invoice not found." }, { status: 404 });
    if (invoice.status === "VOID" && parsed.data.status !== "REFUNDED") {
      return NextResponse.json(
        { error: "Cannot record payment on a voided invoice." },
        { status: 409 }
      );
    }

    const payment = await prisma.payment.create({
      data: {
        invoiceId: invoice.id,
        bookingId: invoice.bookingId,
        amount: parsed.data.amount,
        method: parsed.data.method,
        status: parsed.data.status,
        referenceNo: parsed.data.referenceNo || null,
        notes: parsed.data.notes || null,
        recordedById: user.id,
      },
    });

    const updatedInvoice = await recalculateInvoiceStatus(invoice.id);

    await writeAuditLog({
      user,
      action: parsed.data.status === "REFUNDED" ? "PAYMENT_REFUNDED" : "PAYMENT_RECORDED",
      entityType: "Payment",
      entityId: payment.id,
      metadata: {
        invoiceNumber: invoice.invoiceNumber,
        amount: payment.amount,
        method: payment.method,
        status: payment.status,
      },
      req,
    });

    return NextResponse.json({ payment, invoice: updatedInvoice }, { status: 201 });
  } catch (err) {
    return jsonError(err, "Failed to record payment.");
  }
}
