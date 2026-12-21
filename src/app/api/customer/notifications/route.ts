import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { csrfForbiddenResponse, verifySameOrigin } from "@/lib/security";

export async function GET() {
  const { user, error } = await requireAuth();
  if (error) return error;

  const notifications = await prisma.notification.findMany({
    where: {
      OR: [{ userId: user.id }, { targetRole: { in: ["CUSTOMER", "ALL"] } }],
    },
    orderBy: { createdAt: "desc" },
    take: 40,
  });
  return NextResponse.json({ notifications });
}

export async function PATCH(req: Request) {
  if (!verifySameOrigin(req)) return csrfForbiddenResponse();
  const { user, error } = await requireAuth();
  if (error) return error;

  await prisma.notification.updateMany({
    where: {
      isRead: false,
      OR: [{ userId: user.id }, { targetRole: { in: ["CUSTOMER", "ALL"] } }],
    },
    data: { isRead: true, readAt: new Date() },
  });
  return NextResponse.json({ ok: true });
}
