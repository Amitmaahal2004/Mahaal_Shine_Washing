import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAnyPermission } from "@/lib/auth";
import { writeAuditLog } from "@/lib/audit";
import { csrfForbiddenResponse, jsonError, verifySameOrigin } from "@/lib/security";

export async function DELETE(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!verifySameOrigin(req)) return csrfForbiddenResponse();
  const { user, error } = await requireAnyPermission(["bookings.manage", "settings.edit"]);
  if (error) return error;

  try {
    const { id } = await context.params;
    await prisma.blockedDate.delete({ where: { id } });
    await writeAuditLog({
      user,
      action: "BLOCKED_DATE_DELETED",
      entityType: "BlockedDate",
      entityId: id,
      req,
    });
    return NextResponse.json({ ok: true });
  } catch (err) {
    return jsonError(err, "Failed to remove blocked date.");
  }
}
