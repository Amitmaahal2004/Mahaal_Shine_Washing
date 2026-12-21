import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { getMobileLookupVariants } from "@/lib/format";
import { writeAuditLog } from "@/lib/audit";
import { createNotification } from "@/lib/notifications";
import { csrfForbiddenResponse, jsonError, verifySameOrigin } from "@/lib/security";

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!verifySameOrigin(req)) return csrfForbiddenResponse();
  const { user, error } = await requireAuth();
  if (error) return error;

  try {
    const { id } = await context.params;
    const body = await req.json().catch(() => ({}));
    const reason = typeof body?.reason === "string" ? body.reason.trim().slice(0, 240) : "Cancelled by customer";

    const mobileVariants = user.mobile ? getMobileLookupVariants(user.mobile) : [];
    const matchedCustomers = await prisma.customer.findMany({
      where: {
        OR: [
          { userId: user.id },
          ...(mobileVariants.length > 0 ? [{ mobile: { in: mobileVariants } }] : []),
        ],
      },
      select: { id: true },
    });
    if (matchedCustomers.length === 0) {
      return NextResponse.json({ error: "Customer profile not found." }, { status: 404 });
    }
    const customerIds = new Set(matchedCustomers.map((c) => c.id));

    const booking = await prisma.booking.findUnique({ where: { id } });
    if (!booking || !customerIds.has(booking.customerId)) {
      return NextResponse.json(
        { error: "Forbidden. You can only cancel your own bookings." },
        { status: 403 }
      );
    }

    if (!["PENDING", "CONFIRMED"].includes(booking.status)) {
      return NextResponse.json(
        { error: "Only pending or confirmed bookings can be cancelled online." },
        { status: 409 }
      );
    }

    const updated = await prisma.booking.update({
      where: { id },
      data: {
        status: "CANCELLED",
        cancelReason: reason,
        cancelledAt: new Date(),
      },
    });

    await prisma.bookingStatusHistory.create({
      data: {
        bookingId: id,
        fromStatus: booking.status,
        toStatus: "CANCELLED",
        changedById: user.id,
        changedByRole: "CUSTOMER",
        note: reason,
      },
    });

    await prisma.invoice.updateMany({
      where: { bookingId: id, status: "UNPAID" },
      data: { status: "VOID" },
    });

    await createNotification({
      targetRole: "ADMIN",
      bookingId: id,
      type: "CANCELLED",
      title: `Booking Cancelled: ${booking.bookingCode}`,
      message: `${user.name} cancelled ${booking.serviceName} scheduled on ${booking.bookingDate}. Reason: ${reason}`,
    });

    await writeAuditLog({
      user,
      action: "CUSTOMER_CANCELLED_BOOKING",
      entityType: "Booking",
      entityId: id,
      metadata: { bookingCode: booking.bookingCode, reason },
      req,
    });

    return NextResponse.json({ booking: updated });
  } catch (err) {
    return jsonError(err, "Failed to cancel booking.");
  }
}
