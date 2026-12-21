import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/auth";
import { csvEscape } from "@/lib/format";
import { STATUS_MAP } from "@/lib/constants";
import { writeAuditLog } from "@/lib/audit";
import { jsonError } from "@/lib/security";

export async function GET(req: NextRequest) {
  const { user, error } = await requirePermission("bookings.export");
  if (error) return error;

  try {
    const sp = req.nextUrl.searchParams;
    const status = (sp.get("status") ?? "").trim();
    const date = (sp.get("date") ?? "").trim();
    const dateFrom = (sp.get("dateFrom") ?? "").trim();
    const dateTo = (sp.get("dateTo") ?? "").trim();
    const search = (sp.get("search") ?? "").trim();

    const where: Record<string, unknown> = {};
    if (status && status !== "ALL") where.status = status;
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

    const bookings = await prisma.booking.findMany({
      where,
      orderBy: [{ bookingDate: "desc" }, { createdAt: "desc" }],
    });

    await writeAuditLog({
      user,
      action: "BOOKINGS_EXPORTED",
      entityType: "Booking",
      metadata: { count: bookings.length, status, date },
      req,
    });

    const headers = [
      "Booking ID",
      "Customer Name",
      "Mobile",
      "Car Brand",
      "Car Model",
      "Vehicle Type",
      "Service",
      "Price",
      "Payment Status",
      "Booking Date",
      "Time Slot",
      "Status",
      "Notes",
      "Created At",
    ];

    const lines = [
      headers.map(csvEscape).join(","),
      ...bookings.map((b) =>
        [
          b.bookingCode,
          b.customerName,
          b.mobile,
          b.carBrand,
          b.carModel,
          b.carType,
          b.serviceName,
          b.servicePrice,
          b.paymentStatus,
          b.bookingDate,
          b.timeSlotLabel,
          STATUS_MAP[b.status]?.label ?? b.status,
          b.notes ?? "",
          b.createdAt.toISOString(),
        ]
          .map(csvEscape)
          .join(",")
      ),
    ];

    return new NextResponse(lines.join("\r\n"), {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="Mahaal-syndicate-bookings-${new Date().toISOString().slice(0, 10)}.csv"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    return jsonError(err, "Failed to export CSV.");
  }
}
