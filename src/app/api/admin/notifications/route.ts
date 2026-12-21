import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireDashboardRole, requirePermission } from "@/lib/auth";
import { announcementSchema } from "@/lib/validation";
import { createNotification } from "@/lib/notifications";
import { writeAuditLog } from "@/lib/audit";
import { csrfForbiddenResponse, jsonError, verifySameOrigin } from "@/lib/security";

export async function GET() {
  const { user, error } = await requireDashboardRole(["ADMIN"]);
  if (error) return error;

  const notifications = await prisma.notification.findMany({
    where: {
      OR: [{ userId: user.id }, { targetRole: { in: ["ADMIN", "ALL"] } }],
    },
    orderBy: { createdAt: "desc" },
    take: 60,
  });
  return NextResponse.json({ notifications });
}

export async function POST(req: Request) {
  if (!verifySameOrigin(req)) return csrfForbiddenResponse();
  const { user, error } = await requirePermission("settings.edit");
  if (error) return error;

  try {
    const body = await req.json();
    const parsed = announcementSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid announcement." },
        { status: 400 }
      );
    }

    await createNotification({
      targetRole: parsed.data.targetRole,
      type: "ANNOUNCEMENT",
      title: parsed.data.title,
      message: parsed.data.message,
      channel: parsed.data.channel,
    });

    await writeAuditLog({
      user,
      action: "ANNOUNCEMENT_SENT",
      entityType: "Notification",
      metadata: { targetRole: parsed.data.targetRole, title: parsed.data.title },
      req,
    });

    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (err) {
    return jsonError(err, "Failed to send announcement.");
  }
}

export async function PATCH(req: Request) {
  if (!verifySameOrigin(req)) return csrfForbiddenResponse();
  const { user, error } = await requireDashboardRole(["ADMIN"]);
  if (error) return error;

  try {
    const body = await req.json().catch(() => ({}));
    const id = typeof body?.id === "string" ? body.id : null;
    if (id) {
      await prisma.notification.updateMany({
        where: {
          id,
          OR: [{ userId: user.id }, { targetRole: { in: ["ADMIN", "ALL"] } }],
        },
        data: { isRead: true, readAt: new Date() },
      });
    } else {
      await prisma.notification.updateMany({
        where: {
          isRead: false,
          OR: [{ userId: user.id }, { targetRole: { in: ["ADMIN", "ALL"] } }],
        },
        data: { isRead: true, readAt: new Date() },
      });
      await prisma.adminNotification.updateMany({
        where: { isRead: false },
        data: { isRead: true },
      });
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    return jsonError(err, "Failed to update notifications.");
  }
}
