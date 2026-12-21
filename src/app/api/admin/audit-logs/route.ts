import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAnyPermission } from "@/lib/auth";
import { jsonError } from "@/lib/security";

// Strictly read-only — audit logs cannot be edited or deleted via API
export async function GET(req: NextRequest) {
  const { error } = await requireAnyPermission(["settings.view", "reports.view", "staff.manage"]);
  if (error) return error;

  try {
    const search = (req.nextUrl.searchParams.get("search") ?? "").trim();
    const action = (req.nextUrl.searchParams.get("action") ?? "ALL").trim();
    const limit = Math.min(200, Math.max(20, Number(req.nextUrl.searchParams.get("limit") ?? 100) || 100));

    const where: Record<string, unknown> = {};
    if (action !== "ALL") where.action = action;
    if (search) {
      where.OR = [
        { userEmail: { contains: search } },
        { action: { contains: search } },
        { entityType: { contains: search } },
        { entityId: { contains: search } },
        { userRole: { contains: search } },
      ];
    }

    const logs = await prisma.auditLog.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: limit,
    });

    return NextResponse.json({ logs });
  } catch (err) {
    return jsonError(err, "Failed to load audit logs.");
  }
}
