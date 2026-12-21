import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { parseHighlights } from "@/lib/format";
import { jsonError } from "@/lib/security";

export async function GET(req: NextRequest) {
  try {
    const category = req.nextUrl.searchParams.get("category");
    const where: Record<string, unknown> = { isActive: true };
    if (category && category !== "ALL") {
      where.category = category;
    }

    const services = await prisma.service.findMany({
      where,
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    });

    return NextResponse.json({
      services: services.map((s) => ({
        ...s,
        highlightsList: parseHighlights(s.highlights),
      })),
    });
  } catch (err) {
    return jsonError(err, "Failed to load services.");
  }
}
