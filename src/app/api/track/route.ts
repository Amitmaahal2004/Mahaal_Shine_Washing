import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { trackBookingSchema } from "@/lib/validation";
import { normalizeMobile, formatCurrency, buildWhatsAppGeneralUrl } from "@/lib/format";
import { getPublicSettings } from "@/lib/data";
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
    key: `track:${ip}`,
    limit: 25,
    windowMs: 10 * 60 * 1000,
  });
  if (!rl.allowed) return rateLimitResponse(rl.resetAt);

  try {
    const body = await req.json();
    const parsed = trackBookingSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid tracking details." },
        { status: 400 }
      );
    }

    const code = parsed.data.bookingCode.trim().toUpperCase();
    const mobile = normalizeMobile(parsed.data.mobile);

    const booking = await prisma.booking.findUnique({
      where: { bookingCode: code },
    });

    // Compare normalized last 10 digits to support inputs with/without country code
    const storedDigits = booking ? normalizeMobile(booking.mobile) : "";
    const match =
      booking &&
      (storedDigits === mobile ||
        (storedDigits.length >= 10 &&
          mobile.length >= 10 &&
          storedDigits.slice(-10) === mobile.slice(-10)));

    if (!booking || !match) {
      return NextResponse.json(
        { error: "No booking found matching that Booking ID and mobile number." },
        { status: 404 }
      );
    }

    const settings = await getPublicSettings();
    const priceFormatted = formatCurrency(
      booking.servicePrice,
      settings.currencySymbol,
      settings.currencyCode
    );
    const whatsappUrl = buildWhatsAppGeneralUrl(
      settings.whatsappNumber,
      `Hi Maahal SYNDICATE, I'm checking on my booking *${booking.bookingCode}* (${booking.carBrand} ${booking.carModel} — ${booking.serviceName}).`
    );

    return NextResponse.json({
      booking: {
        bookingCode: booking.bookingCode,
        customerName: booking.customerName,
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
        updatedAt: booking.updatedAt,
        createdAt: booking.createdAt,
      },
      whatsappUrl,
    });
  } catch (err) {
    return jsonError(err, "Unable to track booking right now.");
  }
}
