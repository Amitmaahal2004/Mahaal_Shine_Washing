import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { jsonError } from "@/lib/security";

export async function GET(req: NextRequest) {
  try {
    const category = req.nextUrl.searchParams.get("category");
    const where: Record<string, unknown> = { isActive: true };
    if (category && category !== "ALL") {
      where.category = category;
    }
    const items = await prisma.galleryItem.findMany({
      where,
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    });
    return NextResponse.json({ items });
  } catch (err) {
    return jsonError(err, "Failed to load gallery.");
  }
}
