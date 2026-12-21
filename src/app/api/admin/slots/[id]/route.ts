import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAnyPermission } from "@/lib/auth";
import { timeSlotSchema } from "@/lib/validation";
import { writeAuditLog } from "@/lib/audit";
import { csrfForbiddenResponse, jsonError, verifySameOrigin } from "@/lib/security";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!verifySameOrigin(req)) return csrfForbiddenResponse();
  const { user, error } = await requireAnyPermission(["bookings.manage", "settings.edit"]);
  if (error) return error;

  try {
    const { id } = await context.params;
    const body = await req.json();
    const parsed = timeSlotSchema.partial().safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid time slot update." },
        { status: 400 }
      );
    }
    const slot = await prisma.timeSlot.update({ where: { id }, data: parsed.data });
    await writeAuditLog({
      user,
      action: "TIME_SLOT_UPDATED",
      entityType: "TimeSlot",
      entityId: slot.id,
      metadata: { label: slot.label, capacity: slot.capacity, isActive: slot.isActive },
      req,
    });
    return NextResponse.json({ slot });
  } catch (err) {
    return jsonError(err, "Failed to update time slot.");
  }
}

export async function DELETE(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!verifySameOrigin(req)) return csrfForbiddenResponse();
  const { user, error } = await requireAnyPermission(["bookings.manage", "settings.edit"]);
  if (error) return error;

  try {
    const { id } = await context.params;
    await prisma.timeSlot.delete({ where: { id } });
    await writeAuditLog({
      user,
      action: "TIME_SLOT_DELETED",
      entityType: "TimeSlot",
      entityId: id,
      req,
    });
    return NextResponse.json({ ok: true });
  } catch (err) {
    return jsonError(err, "Failed to delete time slot.");
  }
}
