import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAnyPermission } from "@/lib/auth";
import { assignStaffSchema } from "@/lib/validation";
import { writeAuditLog } from "@/lib/audit";
import { createNotification } from "@/lib/notifications";
import { csrfForbiddenResponse, jsonError, verifySameOrigin } from "@/lib/security";

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!verifySameOrigin(req)) return csrfForbiddenResponse();
  const { user, error } = await requireAnyPermission(["bookings.manage", "staff.manage"]);
  if (error) return error;

  try {
    const { id: bookingId } = await context.params;
    const body = await req.json();
    const parsed = assignStaffSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid staff assignment." },
        { status: 400 }
      );
    }

    const [booking, staff] = await Promise.all([
      prisma.booking.findUnique({ where: { id: bookingId } }),
      prisma.user.findUnique({
        where: { id: parsed.data.staffUserId },
        select: { id: true, name: true, email: true, accountType: true, isActive: true },
      }),
    ]);

    if (!booking) return NextResponse.json({ error: "Booking not found." }, { status: 404 });
    if (!staff || !staff.isActive) {
      return NextResponse.json({ error: "Staff member not found or inactive." }, { status: 404 });
    }

    const assignment = await prisma.staffAssignment.upsert({
      where: {
        bookingId_staffUserId: { bookingId, staffUserId: staff.id },
      },
      update: {
        roleInJob: parsed.data.roleInJob,
        notes: parsed.data.notes ?? null,
        status: "ASSIGNED",
        assignedById: user.id,
        startedAt: null,
        completedAt: null,
      },
      create: {
        bookingId,
        staffUserId: staff.id,
        assignedById: user.id,
        roleInJob: parsed.data.roleInJob,
        notes: parsed.data.notes ?? null,
        status: "ASSIGNED",
      },
      include: { staffUser: { select: { id: true, name: true, email: true } } },
    });

    await createNotification({
      userId: staff.id,
      bookingId,
      type: "STAFF_ASSIGNED",
      title: `New Job Assigned: ${booking.bookingCode}`,
      message: `You are assigned (${parsed.data.roleInJob}) to ${booking.carBrand} ${booking.carModel} — ${booking.serviceName} on ${booking.bookingDate} at ${booking.timeSlotLabel}.`,
    });

    await writeAuditLog({
      user,
      action: "STAFF_ASSIGNED",
      entityType: "Booking",
      entityId: bookingId,
      metadata: {
        bookingCode: booking.bookingCode,
        staffUserId: staff.id,
        staffName: staff.name,
        roleInJob: parsed.data.roleInJob,
      },
      req,
    });

    return NextResponse.json({ assignment }, { status: 201 });
  } catch (err) {
    return jsonError(err, "Failed to assign staff.");
  }
}

export async function DELETE(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!verifySameOrigin(req)) return csrfForbiddenResponse();
  const { user, error } = await requireAnyPermission(["bookings.manage", "staff.manage"]);
  if (error) return error;

  try {
    const { id: bookingId } = await context.params;
    const url = new URL(req.url);
    const staffUserId = url.searchParams.get("staffUserId");
    if (!staffUserId) {
      return NextResponse.json({ error: "staffUserId is required." }, { status: 400 });
    }

    await prisma.staffAssignment.updateMany({
      where: { bookingId, staffUserId },
      data: { status: "REMOVED" },
    });

    await writeAuditLog({
      user,
      action: "STAFF_UNASSIGNED",
      entityType: "Booking",
      entityId: bookingId,
      metadata: { staffUserId },
      req,
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    return jsonError(err, "Failed to remove staff assignment.");
  }
}
