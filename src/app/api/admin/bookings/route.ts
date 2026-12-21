import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { jsonError } from "@/lib/security";

export async function GET(req: NextRequest) {
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    const sp = req.nextUrl.searchParams;
    const search = (sp.get("search") ?? "").trim();
    const status = (sp.get("status") ?? "").trim();
    const date = (sp.get("date") ?? "").trim();
    const dateFrom = (sp.get("dateFrom") ?? "").trim();
    const dateTo = (sp.get("dateTo") ?? "").trim();
    const page = Math.max(1, Number(sp.get("page") ?? 1) || 1);
    const limit = Math.min(50, Math.max(5, Number(sp.get("limit") ?? 12) || 12));

    const where: Record<string, unknown> = {};

    if (status && status !== "ALL") {
      where.status = status;
    }

    if (date && /^\d{4}-\d{2}-\d{2}$/.test(date)) {
      where.bookingDate = date;
    } else if (dateFrom || dateTo) {
      const range: Record<string, string> = {};
      if (dateFrom && /^\d{4}-\d{2}-\d{2}$/.test(dateFrom)) range.gte = dateFrom;
      if (dateTo && /^\d{4}-\d{2}-\d{2}$/.test(dateTo)) range.lte = dateTo;
      if (Object.keys(range).length > 0) where.bookingDate = range;
    }

    if (search) {
      where.OR = [
        { bookingCode: { contains: search } },
        { customerName: { contains: search } },
        { mobile: { contains: search } },
        { carBrand: { contains: search } },
        { carModel: { contains: search } },
        { serviceName: { contains: search } },
      ];
    }

    const [bookings, total] = await Promise.all([
      prisma.booking.findMany({
        where,
        orderBy: [{ bookingDate: "desc" }, { createdAt: "desc" }],
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.booking.count({ where }),
    ]);

    return NextResponse.json({
      bookings,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    });
  } catch (err) {
    return jsonError(err, "Failed to load bookings.");
  }
}
