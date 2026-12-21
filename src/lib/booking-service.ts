import { prisma } from "./prisma";
import {
  generateBookingCode,
  getCanonicalMobile,
  getMobileLookupVariants,
  getServicePriceForCarType,
} from "./format";
import { ensureInvoiceForBooking } from "./billing";
import { createNotification } from "./notifications";
import type { CarType } from "./constants";

export class BookingConflictError extends Error {
  status: number;
  constructor(message: string, status = 409) {
    super(message);
    this.status = status;
  }
}

export async function createTransactionalBooking(input: {
  customerName: string;
  mobile: string;
  carBrand: string;
  carModel: string;
  carType: CarType;
  serviceId: string;
  bookingDate: string;
  timeSlotId: string;
  notes?: string;
  source?: "WEBSITE" | "ADMIN" | "CUSTOMER_PORTAL";
  createdById?: string | null;
  actorRole?: string;
  linkedUserId?: string | null;
  initialStatus?: "PENDING" | "CONFIRMED";
}) {
  const mobile = getCanonicalMobile(input.mobile);
  const mobileVariants = getMobileLookupVariants(input.mobile);

  const booking = await prisma.$transaction(async (tx) => {
    const blocked = await tx.blockedDate.findUnique({
      where: { date: input.bookingDate },
    });
    if (blocked) {
      throw new BookingConflictError(
        `Studio is closed on ${input.bookingDate} (${blocked.reason}). Please choose another date.`,
        409
      );
    }

    const [service, slot] = await Promise.all([
      tx.service.findUnique({ where: { id: input.serviceId } }),
      tx.timeSlot.findUnique({ where: { id: input.timeSlotId } }),
    ]);

    if (!service || !service.isActive) {
      throw new BookingConflictError("Selected service is currently unavailable.", 400);
    }
    if (!slot || !slot.isActive) {
      throw new BookingConflictError("Selected time slot is currently unavailable.", 400);
    }

    const duplicate = await tx.booking.findFirst({
      where: {
        mobile: { in: mobileVariants },
        bookingDate: input.bookingDate,
        timeSlotId: input.timeSlotId,
        status: { not: "CANCELLED" },
      },
      select: { bookingCode: true },
    });
    if (duplicate) {
      throw new BookingConflictError(
        `You already have an active booking (${duplicate.bookingCode}) for this date and time slot.`,
        409
      );
    }

    const occupiedCount = await tx.booking.count({
      where: {
        bookingDate: input.bookingDate,
        timeSlotId: input.timeSlotId,
        status: { not: "CANCELLED" },
      },
    });
    if (occupiedCount >= slot.capacity) {
      throw new BookingConflictError(
        `The ${slot.label} slot is now fully booked. Please select another time slot.`,
        409
      );
    }

    // Match existing Customer across country-code variants (e.g. 6230602387 vs 916230602387)
    const matchedCustomers = await tx.customer.findMany({
      where: {
        OR: [
          { mobile: { in: mobileVariants } },
          ...(input.linkedUserId ? [{ userId: input.linkedUserId }] : []),
        ],
      },
      orderBy: { createdAt: "asc" },
      select: { id: true, mobile: true, userId: true, isBlocked: true },
    });

    if (matchedCustomers.some((c) => c.isBlocked)) {
      throw new BookingConflictError(
        "This account has been suspended. Please contact the studio concierge.",
        403
      );
    }

    const existingCustomer =
      (input.linkedUserId
        ? matchedCustomers.find((c) => c.userId === input.linkedUserId)
        : undefined) ??
      matchedCustomers.find((c) => c.mobile === mobile) ??
      matchedCustomers[0] ??
      null;

    const customer = existingCustomer
      ? await tx.customer.update({
          where: { id: existingCustomer.id },
          data: {
            name: input.customerName,
            ...(input.linkedUserId && !existingCustomer.userId
              ? { userId: input.linkedUserId }
              : {}),
          },
        })
      : await tx.customer.create({
          data: {
            name: input.customerName,
            mobile,
            userId: input.linkedUserId ?? null,
          },
        });

    const price = getServicePriceForCarType(service, input.carType);

    let bookingCode = generateBookingCode(input.bookingDate);
    for (let i = 0; i < 4; i++) {
      const exists = await tx.booking.findUnique({
        where: { bookingCode },
        select: { id: true },
      });
      if (!exists) break;
      bookingCode = generateBookingCode(input.bookingDate);
    }

    const status = input.initialStatus ?? "PENDING";

    const created = await tx.booking.create({
      data: {
        bookingCode,
        customerId: customer.id,
        customerName: input.customerName,
        mobile,
        carBrand: input.carBrand,
        carModel: input.carModel,
        carType: input.carType,
        serviceId: service.id,
        serviceName: service.name,
        servicePrice: price,
        bookingDate: input.bookingDate,
        timeSlotId: slot.id,
        timeSlotLabel: slot.label,
        notes: input.notes?.trim() || null,
        status,
        source: input.source ?? "WEBSITE",
        createdById: input.createdById ?? null,
      },
    });

    await tx.bookingStatusHistory.create({
      data: {
        bookingId: created.id,
        fromStatus: null,
        toStatus: status,
        changedById: input.createdById ?? null,
        changedByRole: input.actorRole ?? (input.source === "WEBSITE" ? "GUEST" : "SYSTEM"),
        note: `Booking created via ${input.source ?? "WEBSITE"}`,
      },
    });

    await tx.adminNotification.create({
      data: {
        bookingId: created.id,
        title: `New Booking ${created.bookingCode}`,
        message: `${created.customerName} booked ${created.serviceName} for ${created.carBrand} ${created.carModel} on ${created.bookingDate} at ${created.timeSlotLabel}.`,
      },
    });

    return { booking: created, customerUserId: customer.userId };
  });

  // Post-transaction non-blocking invoice + unified notifications
  await ensureInvoiceForBooking(booking.booking.id).catch((err) =>
    console.error("[Invoice auto-create failed]", err)
  );

  await createNotification({
    targetRole: "ADMIN",
    bookingId: booking.booking.id,
    type: "NEW_BOOKING",
    title: `New Booking ${booking.booking.bookingCode}`,
    message: `${booking.booking.customerName} booked ${booking.booking.serviceName} (${booking.booking.carBrand} ${booking.booking.carModel}) for ${booking.booking.bookingDate} at ${booking.booking.timeSlotLabel}.`,
  });

  if (booking.customerUserId) {
    await createNotification({
      userId: booking.customerUserId,
      bookingId: booking.booking.id,
      type: booking.booking.status === "CONFIRMED" ? "CONFIRMED" : "NEW_BOOKING",
      title: `Booking ${booking.booking.bookingCode} Received`,
      message: `Your ${booking.booking.serviceName} slot on ${booking.booking.bookingDate} at ${booking.booking.timeSlotLabel} has been recorded.`,
    });
  }

  return booking.booking;
}
