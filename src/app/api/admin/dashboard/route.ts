import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { getTodayDateString } from "@/lib/format";
import { jsonError } from "@/lib/security";

export async function GET() {
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    const today = getTodayDateString();
    const monthPrefix = today.slice(0, 7); // YYYY-MM

    const [
      allBookings,
      totalCustomers,
      unreadNotifications,
      recentNotifications,
      activeServicesCount,
    ] = await Promise.all([
      prisma.booking.findMany({
        orderBy: [{ bookingDate: "asc" }, { createdAt: "desc" }],
      }),
      prisma.customer.count(),
      prisma.adminNotification.count({ where: { isRead: false } }),
      prisma.adminNotification.findMany({
        orderBy: { createdAt: "desc" },
        take: 10,
      }),
      prisma.service.count({ where: { isActive: true } }),
    ]);

    const totalBookings = allBookings.length;
    let todaysBookings = 0;
    let pendingBookings = 0;
    let confirmedBookings = 0;
    let inProgressBookings = 0;
    let completedBookings = 0;
    let cancelledBookings = 0;
    let monthlyRevenue = 0;
    let totalRevenue = 0;

    const statusCounts = new Map<string, number>();
    const vehicleCounts = new Map<string, number>();
    const serviceCounts = new Map<string, { name: string; count: number; revenue: number }>();
    const dailyMap = new Map<string, { date: string; bookings: number; revenue: number }>();

    // Prepare last 14 days labels
    const baseDate = new Date();
    for (let i = 13; i >= 0; i--) {
      const d = new Date(baseDate);
      d.setDate(d.getDate() - i);
      const parts = new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Kolkata",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
      }).formatToParts(d);
      const key = `${parts.find((p) => p.type === "year")?.value}-${parts.find((p) => p.type === "month")?.value}-${parts.find((p) => p.type === "day")?.value}`;
      dailyMap.set(key, { date: key, bookings: 0, revenue: 0 });
    }

    for (const b of allBookings) {
      if (b.bookingDate === today) todaysBookings += 1;
      statusCounts.set(b.status, (statusCounts.get(b.status) ?? 0) + 1);
      vehicleCounts.set(b.carType, (vehicleCounts.get(b.carType) ?? 0) + 1);

      if (b.status === "PENDING") pendingBookings += 1;
      else if (b.status === "CONFIRMED") confirmedBookings += 1;
      else if (b.status === "VEHICLE_RECEIVED" || b.status === "WASHING_IN_PROGRESS") {
        inProgressBookings += 1;
      } else if (b.status === "COMPLETED") completedBookings += 1;
      else if (b.status === "CANCELLED") cancelledBookings += 1;

      if (b.status !== "CANCELLED") {
        totalRevenue += b.servicePrice;
        if (b.bookingDate.startsWith(monthPrefix)) {
          monthlyRevenue += b.servicePrice;
        }
        const entry = serviceCounts.get(b.serviceName) ?? {
          name: b.serviceName,
          count: 0,
          revenue: 0,
        };
        entry.count += 1;
        entry.revenue += b.servicePrice;
        serviceCounts.set(b.serviceName, entry);

        const dayEntry = dailyMap.get(b.bookingDate);
        if (dayEntry) {
          dayEntry.bookings += 1;
          dayEntry.revenue += b.servicePrice;
        }
      }
    }

    const upcomingAppointments = allBookings
      .filter((b) => b.bookingDate >= today && b.status !== "CANCELLED" && b.status !== "COMPLETED")
      .slice(0, 8);

    const trend = Array.from(dailyMap.values()).map((item) => ({
      date: item.date,
      label: new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short" }).format(
        new Date(item.date + "T00:00:00")
      ),
      bookings: item.bookings,
      revenue: item.revenue,
    }));

    const statusBreakdown = Array.from(statusCounts.entries()).map(([status, count]) => ({
      status,
      count,
    }));

    const vehicleMix = Array.from(vehicleCounts.entries()).map(([carType, count]) => ({
      carType,
      count,
    }));

    const topServices = Array.from(serviceCounts.values())
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 6);

    return NextResponse.json({
      kpis: {
        totalBookings,
        todaysBookings,
        pendingBookings,
        confirmedBookings,
        inProgressBookings,
        completedBookings,
        cancelledBookings,
        totalCustomers,
        monthlyRevenue,
        totalRevenue,
        activeServicesCount,
        unreadNotifications,
      },
      trend,
      statusBreakdown,
      vehicleMix,
      topServices,
      upcomingAppointments,
      recentNotifications,
      today,
    });
  } catch (err) {
    return jsonError(err, "Failed to load dashboard metrics.");
  }
}
