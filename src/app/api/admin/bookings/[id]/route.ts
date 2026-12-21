import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/auth";
import { updateBookingSchema } from "@/lib/validation";
import { getCanonicalMobile, getServicePriceForCarType } from "@/lib/format";
import { writeAuditLog } from "@/lib/audit";
import { createNotification } from "@/lib/notifications";
import {
  csrfForbiddenResponse,
  jsonError,
  verifySameOrigin,
} from "@/lib/security";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { error } = await requirePermission("bookings.view");
  if (error) return error;

  try {
    const { id } = await context.params;
    const booking = await prisma.booking.findUnique({
      where: { id },
      include: {
        statusHistory: {
          orderBy: { createdAt: "desc" },
          include: { changedBy: { select: { id: true, name: true, email: true } } },
        },
        staffAssignments: {
          where: { status: { not: "REMOVED" } },
          include: { staffUser: { select: { id: true, name: true, email: true } } },
        },
        invoice: { include: { payments: true } },
      },
    });
    if (!booking) {
      return NextResponse.json({ error: "Booking not found." }, { status: 404 });
    }
    return NextResponse.json({ booking });
  } catch (err) {
    return jsonError(err, "Failed to fetch booking.");
  }
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!verifySameOrigin(req)) return csrfForbiddenResponse();
  const { user, error } = await requirePermission("bookings.edit");
  if (error) return error;
  if (user.dashboardType !== "ADMIN" && !user.isSuperAdmin) {
    return NextResponse.json(
      { error: "Forbidden. Staff must update assigned jobs via the staff portal." },
      { status: 403 }
    );
  }

  try {
    const { id } = await context.params;
    const body = await req.json();
    const parsed = updateBookingSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid booking update." },
        { status: 400 }
      );
    }

    const existing = await prisma.booking.findUnique({
      where: { id },
      include: {
        customer: { select: { userId: true } },
        invoice: { include: { payments: { select: { status: true, amount: true } } } },
      },
    });
    if (!existing) {
      return NextResponse.json({ error: "Booking not found." }, { status: 404 });
    }

    const data: Record<string, unknown> = {};
    if (parsed.data.customerName !== undefined) data.customerName = parsed.data.customerName;
    if (parsed.data.mobile !== undefined) data.mobile = getCanonicalMobile(parsed.data.mobile);
    if (parsed.data.carBrand !== undefined) data.carBrand = parsed.data.carBrand;
    if (parsed.data.carModel !== undefined) data.carModel = parsed.data.carModel;
    if (parsed.data.carType !== undefined) data.carType = parsed.data.carType;
    if (parsed.data.notes !== undefined) data.notes = parsed.data.notes;
    if (parsed.data.staffNotes !== undefined) data.staffNotes = parsed.data.staffNotes;
    if (parsed.data.beforePhotoUrl !== undefined) data.beforePhotoUrl = parsed.data.beforePhotoUrl;
    if (parsed.data.afterPhotoUrl !== undefined) data.afterPhotoUrl = parsed.data.afterPhotoUrl;
    if (parsed.data.status !== undefined) {
      data.status = parsed.data.status;
      if (parsed.data.status === "CANCELLED") {
        data.cancelledAt = new Date();
        data.cancelReason = parsed.data.cancelReason ?? "Cancelled by studio";
      } else if (existing.status === "CANCELLED") {
        data.cancelledAt = null;
        data.cancelReason = null;
      }
    }

    const nextCarType = parsed.data.carType ?? existing.carType;
    const nextServiceId = parsed.data.serviceId ?? existing.serviceId;
    const nextDate = parsed.data.bookingDate ?? existing.bookingDate;
    const nextSlotId = parsed.data.timeSlotId ?? existing.timeSlotId;
    const nextStatus = parsed.data.status ?? existing.status;

    let nextPrice = existing.servicePrice;
    if (parsed.data.serviceId || parsed.data.carType) {
      const svc = await prisma.service.findUnique({ where: { id: nextServiceId } });
      if (!svc) {
        return NextResponse.json({ error: "Selected service not found." }, { status: 400 });
      }
      nextPrice = getServicePriceForCarType(svc, nextCarType);
      data.serviceId = svc.id;
      data.serviceName = svc.name;
      data.servicePrice = nextPrice;
    }

    if (
      (parsed.data.bookingDate ||
        parsed.data.timeSlotId ||
        (existing.status === "CANCELLED" && nextStatus !== "CANCELLED")) &&
      nextStatus !== "CANCELLED"
    ) {
      const slot = await prisma.timeSlot.findUnique({ where: { id: nextSlotId } });
      if (!slot) {
        return NextResponse.json({ error: "Selected time slot not found." }, { status: 400 });
      }
      const otherCount = await prisma.booking.count({
        where: {
          id: { not: existing.id },
          bookingDate: nextDate,
          timeSlotId: nextSlotId,
          status: { not: "CANCELLED" },
        },
      });
      if (otherCount >= slot.capacity) {
        return NextResponse.json(
          { error: `Slot ${slot.label} on ${nextDate} is already at full bay capacity.` },
          { status: 409 }
        );
      }
      data.bookingDate = nextDate;
      data.timeSlotId = slot.id;
      data.timeSlotLabel = slot.label;
    } else {
      if (parsed.data.bookingDate) data.bookingDate = parsed.data.bookingDate;
      if (parsed.data.timeSlotId) {
        const slot = await prisma.timeSlot.findUnique({ where: { id: parsed.data.timeSlotId } });
        if (slot) {
          data.timeSlotId = slot.id;
          data.timeSlotLabel = slot.label;
        }
      }
    }

    const updated = await prisma.$transaction(async (tx) => {
      const row = await tx.booking.update({
        where: { id },
        data,
        include: {
          staffAssignments: {
            where: { status: { not: "REMOVED" } },
            include: { staffUser: { select: { id: true, name: true, email: true } } },
          },
          invoice: { select: { id: true, invoiceNumber: true, totalAmount: true, status: true } },
        },
      });

      // Keep unpaid/voided invoice synchronized with booking status & price changes
      if (existing.invoice) {
        const hasCompletedPayment = existing.invoice.payments.some(
          (p) => p.status === "COMPLETED" && p.amount > 0
        );
        const invoicePatch: Record<string, unknown> = {};
        if (nextStatus === "CANCELLED" && existing.invoice.status === "UNPAID" && !hasCompletedPayment) {
          invoicePatch.status = "VOID";
        } else if (
          existing.status === "CANCELLED" &&
          nextStatus !== "CANCELLED" &&
          existing.invoice.status === "VOID" &&
          !hasCompletedPayment
        ) {
          invoicePatch.status = "UNPAID";
        }
        if (nextPrice !== existing.servicePrice && !hasCompletedPayment) {
          const taxAmount = Math.round((nextPrice * existing.invoice.taxRate) / 100);
          invoicePatch.subtotal = nextPrice;
          invoicePatch.taxAmount = taxAmount;
          invoicePatch.totalAmount = Math.max(0, nextPrice + taxAmount - existing.invoice.discountAmount);
        }
        if (Object.keys(invoicePatch).length > 0) {
          await tx.invoice.update({ where: { id: existing.invoice.id }, data: invoicePatch });
        }
      }

      // Sync active staff assignment status so Staff Manager & Reports stay accurate
      if (parsed.data.status && parsed.data.status !== existing.status) {
        if (parsed.data.status === "COMPLETED") {
          await tx.staffAssignment.updateMany({
            where: { bookingId: id, status: { in: ["ASSIGNED", "IN_PROGRESS"] } },
            data: { status: "COMPLETED", completedAt: new Date() },
          });
        } else if (parsed.data.status === "WASHING_IN_PROGRESS") {
          await tx.staffAssignment.updateMany({
            where: { bookingId: id, status: { in: ["ASSIGNED", "COMPLETED"] } },
            data: { status: "IN_PROGRESS", startedAt: new Date(), completedAt: null },
          });
        } else if (["PENDING", "CONFIRMED", "VEHICLE_RECEIVED"].includes(parsed.data.status)) {
          await tx.staffAssignment.updateMany({
            where: { bookingId: id, status: { in: ["IN_PROGRESS", "COMPLETED"] } },
            data: { status: "ASSIGNED", completedAt: null },
          });
        }

        await tx.bookingStatusHistory.create({
          data: {
            bookingId: existing.id,
            fromStatus: existing.status,
            toStatus: parsed.data.status,
            changedById: user.id,
            changedByRole: user.roles[0]?.name ?? user.accountType,
            note: parsed.data.statusNote ?? null,
          },
        });
      }

      return row;
    });

    if (parsed.data.status && parsed.data.status !== existing.status) {
      if (existing.customer.userId) {
        const notifType =
          parsed.data.status === "CONFIRMED"
            ? "CONFIRMED"
            : parsed.data.status === "CANCELLED"
            ? "CANCELLED"
            : parsed.data.status === "WASHING_IN_PROGRESS"
            ? "WASH_STARTED"
            : parsed.data.status === "COMPLETED"
            ? "WASH_COMPLETED"
            : "CONFIRMED";
        await createNotification({
          userId: existing.customer.userId,
          bookingId: existing.id,
          type: notifType,
          title: `Booking ${existing.bookingCode}: ${parsed.data.status.replaceAll("_", " ")}`,
          message: `Your ${updated.serviceName} booking status is now ${parsed.data.status.replaceAll("_", " ")}.`,
        });
      }
    }

    await writeAuditLog({
      user,
      action: "BOOKING_UPDATED",
      entityType: "Booking",
      entityId: updated.id,
      metadata: {
        bookingCode: updated.bookingCode,
        fromStatus: existing.status,
        toStatus: updated.status,
      },
      req,
    });

    return NextResponse.json({ booking: updated });
  } catch (err) {
    return jsonError(err, "Failed to update booking.");
  }
}

export async function DELETE(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!verifySameOrigin(req)) return csrfForbiddenResponse();
  const { user, error } = await requirePermission("bookings.delete");
  if (error) return error;

  try {
    const { id } = await context.params;
    const deleted = await prisma.booking.delete({ where: { id } });

    await writeAuditLog({
      user,
      action: "BOOKING_DELETED",
      entityType: "Booking",
      entityId: id,
      metadata: { bookingCode: deleted.bookingCode, customerName: deleted.customerName },
      req,
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    return jsonError(err, "Failed to delete booking.");
  }
}
