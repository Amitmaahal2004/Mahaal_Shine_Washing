import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/auth";
import { ensureInvoiceForBooking } from "@/lib/billing";
import { writeAuditLog } from "@/lib/audit";
import { csrfForbiddenResponse, jsonError, verifySameOrigin } from "@/lib/security";

export async function GET(req: NextRequest) {
  const { error } = await requirePermission("invoices.view");
  if (error) return error;

  try {
    const status = (req.nextUrl.searchParams.get("status") ?? "ALL").trim();
    const search = (req.nextUrl.searchParams.get("search") ?? "").trim();

    const where: Record<string, unknown> = {};
    if (status !== "ALL") where.status = status;
    if (search) {
      where.OR = [
        { invoiceNumber: { contains: search } },
        { customer: { name: { contains: search } } },
        { booking: { bookingCode: { contains: search } } },
      ];
    }

    const invoices = await prisma.invoice.findMany({
      where,
      orderBy: { issuedAt: "desc" },
      include: {
        customer: { select: { id: true, name: true, mobile: true, email: true } },
        booking: {
          select: {
            id: true,
            bookingCode: true,
            serviceName: true,
            carBrand: true,
            carModel: true,
            bookingDate: true,
            status: true,
          },
        },
        payments: { orderBy: { paidAt: "desc" } },
      },
    });

    const summary = {
      totalBilled: invoices.filter((i) => i.status !== "VOID").reduce((s, i) => s + i.totalAmount, 0),
      totalCollected: invoices
        .flatMap((i) => i.payments)
        .filter((p) => p.status === "COMPLETED")
        .reduce((s, p) => s + p.amount, 0),
      unpaidCount: invoices.filter((i) => i.status === "UNPAID").length,
      paidCount: invoices.filter((i) => i.status === "PAID").length,
    };

    return NextResponse.json({ invoices, summary });
  } catch (err) {
    return jsonError(err, "Failed to load invoices.");
  }
}

export async function POST(req: Request) {
  if (!verifySameOrigin(req)) return csrfForbiddenResponse();
  const { user, error } = await requirePermission("invoices.create");
  if (error) return error;

  try {
    const body = await req.json();
    const bookingId = typeof body?.bookingId === "string" ? body.bookingId : "";
    if (!bookingId) {
      return NextResponse.json({ error: "bookingId is required." }, { status: 400 });
    }
    const invoice = await ensureInvoiceForBooking(bookingId);
    if (!invoice) {
      return NextResponse.json({ error: "Booking not found." }, { status: 404 });
    }
    await writeAuditLog({
      user,
      action: "INVOICE_GENERATED",
      entityType: "Invoice",
      entityId: invoice.id,
      metadata: { invoiceNumber: invoice.invoiceNumber, totalAmount: invoice.totalAmount },
      req,
    });
    return NextResponse.json({ invoice }, { status: 201 });
  } catch (err) {
    return jsonError(err, "Failed to generate invoice.");
  }
}
