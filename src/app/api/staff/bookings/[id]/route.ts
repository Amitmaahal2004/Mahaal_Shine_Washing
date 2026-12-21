import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireDashboardRole } from "@/lib/auth";
import { writeAuditLog } from "@/lib/audit";
import { createNotification } from "@/lib/notifications";
import { csrfForbiddenResponse, jsonError, verifySameOrigin } from "@/lib/security";

const staffUpdateSchema = z.object({
  status: z.enum(["VEHICLE_RECEIVED", "WASHING_IN_PROGRESS", "COMPLETED"]).optional(),
  staffNotes: z.string().trim().max(800).optional(),
});

// Staff can ONLY update their own assigned bookings (cannot delete, change price, or touch unassigned bookings)
export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!verifySameOrigin(req)) return csrfForbiddenResponse();
  const { user, error } = await requireDashboardRole(["STAFF", "ADMIN"]);
  if (error) return error;

  try {
    const { id: bookingId } = await context.params;
    const assignment = await prisma.staffAssignment.findFirst({
      where: {
        bookingId,
        staffUserId: user.id,
        status: { not: "REMOVED" },
      },
    });

    if (!assignment && !user.isSuperAdmin) {
      return NextResponse.json(
        { error: "Forbidden. This job is not assigned to you." },
        { status: 403 }
      );
    }

    const body = await req.json();
    const parsed = staffUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid job update." },
        { status: 400 }
      );
    }

    const existing = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: { customer: { select: { userId: true } } },
    });
    if (!existing) return NextResponse.json({ error: "Booking not found." }, { status: 404 });
    if (existing.status === "CANCELLED" && parsed.data.status) {
      return NextResponse.json(
        { error: "Cannot change status of a cancelled booking." },
        { status: 409 }
      );
    }

    const updated = await prisma.booking.update({
      where: { id: bookingId },
      data: {
        ...(parsed.data.status ? { status: parsed.data.status } : {}),
        ...(parsed.data.staffNotes !== undefined ? { staffNotes: parsed.data.staffNotes } : {}),
      },
    });

    if (assignment && parsed.data.status) {
      await prisma.staffAssignment.update({
        where: { id: assignment.id },
        data: {
          status:
            parsed.data.status === "COMPLETED"
              ? "COMPLETED"
              : parsed.data.status === "WASHING_IN_PROGRESS"
              ? "IN_PROGRESS"
              : "ASSIGNED",
          ...(parsed.data.status === "WASHING_IN_PROGRESS" && !assignment.startedAt
            ? { startedAt: new Date() }
            : {}),
          ...(parsed.data.status === "COMPLETED" ? { completedAt: new Date() } : {}),
        },
      });
    }

    if (parsed.data.status && parsed.data.status !== existing.status) {
      await prisma.bookingStatusHistory.create({
        data: {
          bookingId,
          fromStatus: existing.status,
          toStatus: parsed.data.status,
          changedById: user.id,
          changedByRole: user.roles[0]?.name ?? user.accountType,
          note: parsed.data.staffNotes || null,
        },
      });

      const label = parsed.data.status.replaceAll("_", " ");
      const notifType =
        parsed.data.status === "WASHING_IN_PROGRESS"
          ? "WASH_STARTED"
          : parsed.data.status === "COMPLETED"
          ? "WASH_COMPLETED"
          : "CONFIRMED";

      await createNotification({
        targetRole: "ADMIN",
        bookingId,
        type: notifType,
        title: `Job ${existing.bookingCode}: ${label}`,
        message: `${user.name} updated ${existing.carBrand} ${existing.carModel} to ${label}.`,
      });

      if (existing.customer.userId) {
        await createNotification({
          userId: existing.customer.userId,
          bookingId,
          type: notifType,
          title: `Vehicle Update: ${label}`,
          message: `Your ${existing.carBrand} ${existing.carModel} (${existing.bookingCode}) is now ${label}.`,
        });
      }
    }

    await writeAuditLog({
      user,
      action: "STAFF_JOB_UPDATED",
      entityType: "Booking",
      entityId: bookingId,
      metadata: {
        bookingCode: existing.bookingCode,
        fromStatus: existing.status,
        toStatus: updated.status,
      },
      req,
    });

    return NextResponse.json({ booking: updated });
  } catch (err) {
    return jsonError(err, "Failed to update job status.");
  }
}
