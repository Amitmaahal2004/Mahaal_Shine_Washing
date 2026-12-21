import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { createBookingSchema } from "@/lib/validation";
import {
  BookingConflictError,
  createTransactionalBooking,
} from "@/lib/booking-service";
import { getPublicSettings } from "@/lib/data";
import { buildWhatsAppBookingUrl, formatCurrency } from "@/lib/format";
import {
  checkRateLimit,
  csrfForbiddenResponse,
  getClientIp,
  jsonError,
  rateLimitResponse,
  verifySameOrigin,
} from "@/lib/security";

export async function POST(req: Request) {
  if (!verifySameOrigin(req)) return csrfForbiddenResponse();

  const ip = getClientIp(req);
  const rl = checkRateLimit({
    key: `booking:${ip}`,
    limit: 12,
    windowMs: 10 * 60 * 1000,
  });
  if (!rl.allowed) return rateLimitResponse(rl.resetAt);

  try {
    const body = await req.json();
    const parsed = createBookingSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message ?? "Please check your booking details.",
          fieldErrors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    // Honeypot anti-spam trap: pretend success quietly if bot filled hidden field
    if (parsed.data.website && parsed.data.website.trim().length > 0) {
      return NextResponse.json({ ok: true }, { status: 200 });
    }

    const currentUser = await getCurrentUser();
    const isCustomerUser = currentUser?.accountType === "CUSTOMER";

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
      source: isCustomerUser ? "CUSTOMER_PORTAL" : "WEBSITE",
      createdById: currentUser?.id ?? null,
      linkedUserId: isCustomerUser ? currentUser.id : null,
      actorRole: currentUser ? currentUser.roles[0]?.name ?? currentUser.accountType : "GUEST",
    });

    const settings = await getPublicSettings();
    const priceFormatted = formatCurrency(
      booking.servicePrice,
      settings.currencySymbol,
      settings.currencyCode
    );
    const whatsappUrl = buildWhatsAppBookingUrl({
      whatsappNumber: settings.whatsappNumber,
      bookingCode: booking.bookingCode,
      customerName: booking.customerName,
      carBrand: booking.carBrand,
      carModel: booking.carModel,
      carType: booking.carType,
      serviceName: booking.serviceName,
      bookingDate: booking.bookingDate,
      timeSlotLabel: booking.timeSlotLabel,
      priceFormatted,
    });

    return NextResponse.json(
      {
        booking: {
          bookingCode: booking.bookingCode,
          customerName: booking.customerName,
          mobile: booking.mobile,
          carBrand: booking.carBrand,
          carModel: booking.carModel,
          carType: booking.carType,
          serviceName: booking.serviceName,
          servicePrice: booking.servicePrice,
          priceFormatted,
          bookingDate: booking.bookingDate,
          timeSlotLabel: booking.timeSlotLabel,
          status: booking.status,
          notes: booking.notes,
          createdAt: booking.createdAt,
        },
        whatsappUrl,
      },
      { status: 201 }
    );
  } catch (err) {
    if (err instanceof BookingConflictError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return jsonError(err, "Could not complete your booking. Please try again.");
  }
}
