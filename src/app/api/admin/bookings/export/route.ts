import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { csvEscape } from "@/lib/format";
import { STATUS_MAP } from "@/lib/constants";
import { jsonError } from "@/lib/security";

export async function GET(req: NextRequest) {
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    const sp = req.nextUrl.searchParams;
    const status = (sp.get("status") ?? "").trim();
    const date = (sp.get("date") ?? "").trim();
    const search = (sp.get("search") ?? "").trim();

    const where: Record<string, unknown> = {};
    if (status && status !== "ALL") where.status = status;
    if (date && /^\d{4}-\d{2}-\d{2}$/.test(date)) where.bookingDate = date;
    if (search) {
      where.OR = [
        { bookingCode: { contains: search } },
        { customerName: { contains: search } },
        { mobile: { contains: search } },
        { carBrand: { contains: search } },
        { carModel: { contains: search } },
      ];
    }

    const bookings = await prisma.booking.findMany({
      where,
      orderBy: [{ bookingDate: "desc" }, { createdAt: "desc" }],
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
        "Content-Disposition": `attachment; filename="maahal-syndicate-bookings-${new Date().toISOString().slice(0, 10)}.csv"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    return jsonError(err, "Failed to export CSV.");
  }
}
