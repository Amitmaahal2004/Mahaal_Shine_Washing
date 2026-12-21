import { prisma } from "./prisma";
import {
  generateBookingCode,
  getServicePriceForCarType,
  normalizeMobile,
} from "./format";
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
  source?: "WEBSITE" | "ADMIN";
}) {
  const mobile = normalizeMobile(input.mobile);

  return prisma.$transaction(async (tx) => {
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

    // Prevent duplicate booking for the same mobile + date + slot + non-cancelled status
    const duplicate = await tx.booking.findFirst({
      where: {
        mobile,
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

    // Prevent double-booking beyond bay capacity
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

    // Upsert unique customer record
    const customer = await tx.customer.upsert({
      where: { mobile },
      update: { name: input.customerName },
      create: {
        name: input.customerName,
        mobile,
      },
    });

    const price = getServicePriceForCarType(service, input.carType);

    // Ensure unique booking code
    let bookingCode = generateBookingCode(input.bookingDate);
    for (let i = 0; i < 4; i++) {
      const exists = await tx.booking.findUnique({
        where: { bookingCode },
        select: { id: true },
      });
      if (!exists) break;
      bookingCode = generateBookingCode(input.bookingDate);
    }

    const booking = await tx.booking.create({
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
        status: "PENDING",
        source: input.source ?? "WEBSITE",
      },
    });

    // Notify admin dashboard
    await tx.adminNotification.create({
      data: {
        bookingId: booking.id,
        title: `New Booking ${booking.bookingCode}`,
        message: `${booking.customerName} booked ${booking.serviceName} for ${booking.carBrand} ${booking.carModel} on ${booking.bookingDate} at ${booking.timeSlotLabel}.`,
      },
    });

    return booking;
  });
}
