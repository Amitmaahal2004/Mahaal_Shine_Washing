import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/auth";
import { createBookingSchema } from "@/lib/validation";
import {
  BookingConflictError,
  createTransactionalBooking,
} from "@/lib/booking-service";
import { getMobileLookupVariants } from "@/lib/format";
import { writeAuditLog } from "@/lib/audit";
import { csrfForbiddenResponse, jsonError, verifySameOrigin } from "@/lib/security";

export async function GET(req: NextRequest) {
  const { error } = await requirePermission("bookings.view");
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
      const mobileDigits = search.replace(/[^\d]/g, "");
      const mobileVariants = mobileDigits.length >= 7 ? getMobileLookupVariants(search) : [];
      where.OR = [
        { bookingCode: { contains: search } },
        { customerName: { contains: search } },
        { mobile: { contains: search } },
        ...(mobileVariants.length > 0 ? [{ mobile: { in: mobileVariants } }] : []),
        ...(mobileDigits.length >= 7 ? [{ mobile: { contains: mobileDigits } }] : []),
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
        include: {
          staffAssignments: {
            where: { status: { not: "REMOVED" } },
            include: {
              staffUser: { select: { id: true, name: true, email: true } },
            },
          },
          invoice: {
            select: { id: true, invoiceNumber: true, totalAmount: true, status: true },
          },
        },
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

// Create manual booking from Admin/Receptionist dashboard
export async function POST(req: Request) {
  if (!verifySameOrigin(req)) return csrfForbiddenResponse();
  const { user, error } = await requirePermission("bookings.create");
  if (error) return error;

  try {
    const body = await req.json();
    const parsed = createBookingSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid booking details." },
        { status: 400 }
      );
    }

    const booking = await createTransactionalBooking({
      customerName: parsed.data.customerName,
      mobile: parsed.data.mobile,
      carBrand: parsed.data.carBrand,
      carModel: parsed.data.carModel,
      carType: parsed.data.carType,
      serviceId: parsed.data.serviceId,
      bookingDate: parsed.data.bookingDate,
      timeSlotId: parsed.data.timeSlotId,
      notes: parsed.data.notes,
      source: "ADMIN",
      createdById: user.id,
      actorRole: user.roles[0]?.name ?? user.accountType,
      initialStatus: parsed.data.initialStatus ?? "CONFIRMED",
    });

    await writeAuditLog({
      user,
      action: "BOOKING_CREATED_MANUAL",
      entityType: "Booking",
      entityId: booking.id,
      metadata: {
        bookingCode: booking.bookingCode,
        customerName: booking.customerName,
        serviceName: booking.serviceName,
        servicePrice: booking.servicePrice,
      },
      req,
    });

    return NextResponse.json({ booking }, { status: 201 });
  } catch (err) {
    if (err instanceof BookingConflictError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return jsonError(err, "Failed to create manual booking.");
  }
}
