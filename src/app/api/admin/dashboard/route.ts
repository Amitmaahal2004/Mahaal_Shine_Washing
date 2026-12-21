import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireDashboardRole } from "@/lib/auth";
import { hasPermission } from "@/lib/rbac";
import { getTodayDateString } from "@/lib/format";
import { jsonError } from "@/lib/security";

export async function GET() {
  const { user, error } = await requireDashboardRole(["ADMIN"]);
  if (error) return error;
  if (!hasPermission(user, "dashboard.view")) {
    return NextResponse.json(
      { error: "Forbidden. Missing required permission: dashboard.view" },
      { status: 403 }
    );
  }

  try {
    const canViewFinancials = hasPermission(user, "financial_data.view");
    const today = getTodayDateString();
    const monthPrefix = today.slice(0, 7);

    const [
      allBookings,
      completedPayments,
      totalCustomers,
      totalStaff,
      unreadNotifications,
      recentNotifications,
      activeServicesCount,
      recentActivities,
    ] = await Promise.all([
      prisma.booking.findMany({
        orderBy: [{ bookingDate: "asc" }, { createdAt: "desc" }],
        include: {
          staffAssignments: {
            where: { status: { not: "REMOVED" } },
            include: { staffUser: { select: { id: true, name: true } } },
          },
        },
      }),
      canViewFinancials
        ? prisma.payment.findMany({
            where: { status: "COMPLETED" },
            select: { amount: true, paidAt: true },
          })
        : Promise.resolve([]),
      prisma.customer.count(),
      prisma.user.count({ where: { accountType: { in: ["STAFF", "ADMIN"] }, isActive: true } }),
      prisma.notification.count({
        where: {
          isRead: false,
          OR: [{ userId: user.id }, { targetRole: { in: ["ADMIN", "ALL"] } }],
        },
      }),
      prisma.notification.findMany({
        where: { OR: [{ userId: user.id }, { targetRole: { in: ["ADMIN", "ALL"] } }] },
        orderBy: { createdAt: "desc" },
        take: 10,
      }),
      prisma.service.count({ where: { isActive: true } }),
      prisma.auditLog.findMany({
        orderBy: { createdAt: "desc" },
        take: 10,
        select: {
          id: true,
          userEmail: true,
          userRole: true,
          action: true,
          entityType: true,
          entityId: true,
          createdAt: true,
        },
      }),
    ]);

    const totalBookings = allBookings.length;
    let todaysBookings = 0;
    let pendingBookings = 0;
    let confirmedBookings = 0;
    let inProgressBookings = 0;
    let completedBookings = 0;
    let cancelledBookings = 0;
    let monthlyRevenue = 0;
    let dailyRevenue = 0;
    let totalRevenue = 0;
    let pipelineValue = 0;
    let completedServiceRevenue = 0;

    const statusCounts = new Map<string, number>();
    const vehicleCounts = new Map<string, number>();
    const serviceCounts = new Map<string, { name: string; count: number; revenue: number }>();
    const dailyMap = new Map<string, { date: string; bookings: number; revenue: number }>();

    const toIstDateKey = (date: Date) => {
      const parts = new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Kolkata",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
      }).formatToParts(date);
      return `${parts.find((p) => p.type === "year")?.value}-${parts.find((p) => p.type === "month")?.value}-${parts.find((p) => p.type === "day")?.value}`;
    };

    const baseDate = new Date();
    for (let i = 13; i >= 0; i--) {
      const d = new Date(baseDate.getTime() - i * 86_400_000);
      const key = toIstDateKey(d);
      dailyMap.set(key, { date: key, bookings: 0, revenue: 0 });
    }

    for (const p of completedPayments) {
      const pKey = toIstDateKey(p.paidAt);
      totalRevenue += p.amount;
      if (pKey === today) dailyRevenue += p.amount;
      if (pKey.startsWith(monthPrefix)) monthlyRevenue += p.amount;
      const dayEntry = dailyMap.get(pKey);
      if (dayEntry) {
        dayEntry.revenue += p.amount;
      }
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
        pipelineValue += b.servicePrice;
        if (b.status === "COMPLETED") completedServiceRevenue += b.servicePrice;

        const entry = serviceCounts.get(b.serviceName) ?? {
          name: b.serviceName,
          count: 0,
          revenue: 0,
        };
        entry.count += 1;
        if (b.status === "COMPLETED") {
          entry.revenue += b.servicePrice;
        }
        serviceCounts.set(b.serviceName, entry);

        const dayEntry = dailyMap.get(b.bookingDate);
        if (dayEntry) {
          dayEntry.bookings += 1;
        }
      }
    }

    const upcomingAppointments = allBookings
      .filter((b) => b.bookingDate >= today && b.status !== "CANCELLED" && b.status !== "COMPLETED")
      .slice(0, 8)
      .map((b) => ({
        id: b.id,
        bookingCode: b.bookingCode,
        customerName: b.customerName,
        carBrand: b.carBrand,
        carModel: b.carModel,
        serviceName: b.serviceName,
        servicePrice: canViewFinancials ? b.servicePrice : 0,
        bookingDate: b.bookingDate,
        timeSlotLabel: b.timeSlotLabel,
        status: b.status,
        assignedStaff: b.staffAssignments.map((a) => a.staffUser.name),
      }));

    const trend = Array.from(dailyMap.values()).map((item) => ({
      date: item.date,
      label: new Intl.DateTimeFormat("en-IN", {
        timeZone: "UTC",
        day: "numeric",
        month: "short",
      }).format(new Date(item.date + "T00:00:00Z")),
      bookings: item.bookings,
      revenue: canViewFinancials ? item.revenue : 0,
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
      .sort((a, b) => (canViewFinancials ? b.revenue - a.revenue : b.count - a.count))
      .slice(0, 6)
      .map((s) => ({
        name: s.name,
        count: s.count,
        revenue: canViewFinancials ? s.revenue : 0,
      }));

    return NextResponse.json({
      canViewFinancials,
      kpis: {
        totalBookings,
        todaysBookings,
        pendingBookings,
        confirmedBookings,
        inProgressBookings,
        completedBookings,
        cancelledBookings,
        totalCustomers,
        totalStaff,
        dailyRevenue: canViewFinancials ? dailyRevenue : null,
        monthlyRevenue: canViewFinancials ? monthlyRevenue : null,
        totalRevenue: canViewFinancials ? totalRevenue : null,
        completedServiceRevenue: canViewFinancials ? completedServiceRevenue : null,
        pipelineValue: canViewFinancials ? pipelineValue : null,
        activeServicesCount,
        unreadNotifications,
      },
      trend,
      statusBreakdown,
      vehicleMix,
      topServices,
      upcomingAppointments,
      recentNotifications,
      recentActivities,
      today,
    });
  } catch (err) {
    return jsonError(err, "Failed to load dashboard metrics.");
  }
}
