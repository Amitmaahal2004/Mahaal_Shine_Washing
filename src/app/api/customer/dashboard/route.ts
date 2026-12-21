import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { getMobileLookupVariants, getTodayDateString } from "@/lib/format";
import { jsonError } from "@/lib/security";

export async function GET() {
  const { user, error } = await requireAuth();
  if (error) return error;

  try {
    const today = getTodayDateString();
    const mobileVariants = user.mobile ? getMobileLookupVariants(user.mobile) : [];
    const matchedCustomers = await prisma.customer.findMany({
      where: {
        OR: [
          { userId: user.id },
          ...(mobileVariants.length > 0 ? [{ mobile: { in: mobileVariants } }] : []),
        ],
      },
      orderBy: { createdAt: "asc" },
      include: {
        bookings: {
          orderBy: [{ bookingDate: "desc" }, { createdAt: "desc" }],
          include: {
            service: { select: { slug: true } },
            invoice: { include: { payments: true } },
          },
        },
        invoices: {
          orderBy: { issuedAt: "desc" },
          include: {
            booking: {
              select: {
                bookingCode: true,
                serviceName: true,
                carBrand: true,
                carModel: true,
                bookingDate: true,
              },
            },
            payments: true,
          },
        },
      },
    });

    const primaryCustomer =
      matchedCustomers.find((c) => c.userId === user.id) ?? matchedCustomers[0] ?? null;

    const bookingMap = new Map<string, (typeof matchedCustomers)[number]["bookings"][number]>();
    const invoiceMap = new Map<string, (typeof matchedCustomers)[number]["invoices"][number]>();
    for (const c of matchedCustomers) {
      for (const b of c.bookings) bookingMap.set(b.id, b);
      for (const inv of c.invoices) invoiceMap.set(inv.id, inv);
    }

    const bookings = Array.from(bookingMap.values()).sort((a, b) => {
      if (a.bookingDate !== b.bookingDate) return b.bookingDate.localeCompare(a.bookingDate);
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
    const invoices = Array.from(invoiceMap.values()).sort(
      (a, b) => new Date(b.issuedAt).getTime() - new Date(a.issuedAt).getTime()
    );
    const upcoming = bookings.filter(
      (b) => b.bookingDate >= today && b.status !== "CANCELLED" && b.status !== "COMPLETED"
    );

    const unreadNotifications = await prisma.notification.count({
      where: {
        isRead: false,
        OR: [{ userId: user.id }, { targetRole: { in: ["CUSTOMER", "ALL"] } }],
      },
    });

    return NextResponse.json({
      customer: primaryCustomer
        ? {
            id: primaryCustomer.id,
            name: primaryCustomer.name,
            mobile: primaryCustomer.mobile,
            email: primaryCustomer.email,
            address: primaryCustomer.address,
            vehicleNotes: primaryCustomer.vehicleNotes,
          }
        : null,
      stats: {
        totalBookings: bookings.length,
        upcomingCount: upcoming.length,
        completedCount: bookings.filter((b) => b.status === "COMPLETED").length,
        unpaidInvoices: invoices.filter((i) => i.status === "UNPAID" || i.status === "PARTIAL").length,
        unreadNotifications,
      },
      bookings,
      invoices,
      today,
    });
  } catch (err) {
    return jsonError(err, "Failed to load customer dashboard.");
  }
}
