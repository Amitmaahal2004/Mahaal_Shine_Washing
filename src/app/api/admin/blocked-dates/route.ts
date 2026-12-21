import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAnyPermission } from "@/lib/auth";
import { blockedDateSchema } from "@/lib/validation";
import { writeAuditLog } from "@/lib/audit";
import { csrfForbiddenResponse, jsonError, verifySameOrigin } from "@/lib/security";

export async function POST(req: Request) {
  if (!verifySameOrigin(req)) return csrfForbiddenResponse();
  const { user, error } = await requireAnyPermission(["bookings.manage", "settings.edit"]);
  if (error) return error;

  try {
    const body = await req.json();
    const parsed = blockedDateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid date." },
        { status: 400 }
      );
    }
    const blockedDate = await prisma.blockedDate.create({ data: parsed.data });
    await writeAuditLog({
      user,
      action: "BLOCKED_DATE_CREATED",
      entityType: "BlockedDate",
      entityId: blockedDate.id,
      metadata: { date: blockedDate.date, reason: blockedDate.reason },
      req,
    });
    return NextResponse.json({ blockedDate }, { status: 201 });
  } catch (err) {
    return jsonError(err, "Failed to block date.");
  }
}
