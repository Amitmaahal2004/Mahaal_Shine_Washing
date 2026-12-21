import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireDashboardRole } from "@/lib/auth";
import { csrfForbiddenResponse, verifySameOrigin } from "@/lib/security";

export async function GET() {
  const { user, error } = await requireDashboardRole(["STAFF", "ADMIN"]);
  if (error) return error;

  const notifications = await prisma.notification.findMany({
    where: {
      OR: [{ userId: user.id }, { targetRole: { in: ["STAFF", "ALL"] } }],
    },
    orderBy: { createdAt: "desc" },
    take: 40,
  });
  return NextResponse.json({ notifications });
}

export async function PATCH(req: Request) {
  if (!verifySameOrigin(req)) return csrfForbiddenResponse();
  const { user, error } = await requireDashboardRole(["STAFF", "ADMIN"]);
  if (error) return error;

  await prisma.notification.updateMany({
    where: {
      isRead: false,
      OR: [{ userId: user.id }, { targetRole: { in: ["STAFF", "ALL"] } }],
    },
    data: { isRead: true, readAt: new Date() },
  });
  return NextResponse.json({ ok: true });
}
