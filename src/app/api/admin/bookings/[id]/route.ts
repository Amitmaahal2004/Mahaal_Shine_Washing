import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { updateBookingSchema } from "@/lib/validation";
import { getServicePriceForCarType, normalizeMobile } from "@/lib/format";
import {
  csrfForbiddenResponse,
  jsonError,
  verifySameOrigin,
} from "@/lib/security";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!verifySameOrigin(req)) return csrfForbiddenResponse();
  const { error } = await requireAdmin();
  if (error) return error;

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

    const existing = await prisma.booking.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Booking not found." }, { status: 404 });
    }

    const data: Record<string, unknown> = {};
    if (parsed.data.customerName !== undefined) data.customerName = parsed.data.customerName;
    if (parsed.data.mobile !== undefined) data.mobile = normalizeMobile(parsed.data.mobile);
    if (parsed.data.carBrand !== undefined) data.carBrand = parsed.data.carBrand;
    if (parsed.data.carModel !== undefined) data.carModel = parsed.data.carModel;
    if (parsed.data.carType !== undefined) data.carType = parsed.data.carType;
    if (parsed.data.notes !== undefined) data.notes = parsed.data.notes;
    if (parsed.data.status !== undefined) data.status = parsed.data.status;

    const nextCarType = parsed.data.carType ?? existing.carType;
    const nextServiceId = parsed.data.serviceId ?? existing.serviceId;
    const nextDate = parsed.data.bookingDate ?? existing.bookingDate;
    const nextSlotId = parsed.data.timeSlotId ?? existing.timeSlotId;
    const nextStatus = parsed.data.status ?? existing.status;

    if (parsed.data.serviceId || parsed.data.carType) {
      const svc = await prisma.service.findUnique({ where: { id: nextServiceId } });
      if (!svc) {
        return NextResponse.json({ error: "Selected service not found." }, { status: 400 });
      }
      data.serviceId = svc.id;
      data.serviceName = svc.name;
      data.servicePrice = getServicePriceForCarType(svc, nextCarType);
    }

    if (
      (parsed.data.bookingDate || parsed.data.timeSlotId || (existing.status === "CANCELLED" && nextStatus !== "CANCELLED")) &&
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

    const updated = await prisma.booking.update({
      where: { id },
      data,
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
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    const { id } = await context.params;
    await prisma.booking.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (err) {
    return jsonError(err, "Failed to delete booking.");
  }
}
