import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/auth";
import { hasPermission } from "@/lib/rbac";
import { csvEscape } from "@/lib/format";
import { writeAuditLog } from "@/lib/audit";
import { jsonError } from "@/lib/security";

export async function GET(req: NextRequest) {
  const { user, error } = await requirePermission("reports.view");
  if (error) return error;

  try {
    const canViewFinancials = hasPermission(user, "financial_data.view");
    const format = req.nextUrl.searchParams.get("format");

    const [bookings, payments, staffUsers] = await Promise.all([
      prisma.booking.findMany({ orderBy: { bookingDate: "desc" } }),
      canViewFinancials
        ? prisma.payment.findMany({ where: { status: "COMPLETED" } })
        : Promise.resolve([]),
      prisma.user.findMany({
        where: { accountType: { in: ["STAFF", "ADMIN"] } },
        select: {
          id: true,
          name: true,
          email: true,
          staffProfile: { select: { title: true, employeeCode: true } },
          staffAssignments: { where: { status: { not: "REMOVED" } }, select: { status: true } },
        },
      }),
    ]);

    const serviceMap = new Map<string, { name: string; bookings: number; revenue: number }>();
    const vehicleMap = new Map<string, { carType: string; bookings: number; revenue: number }>();

    for (const b of bookings) {
      if (b.status === "CANCELLED") continue;
      const s = serviceMap.get(b.serviceName) ?? { name: b.serviceName, bookings: 0, revenue: 0 };
      s.bookings += 1;
      s.revenue += b.servicePrice;
      serviceMap.set(b.serviceName, s);

      const v = vehicleMap.get(b.carType) ?? { carType: b.carType, bookings: 0, revenue: 0 };
      v.bookings += 1;
      v.revenue += b.servicePrice;
      vehicleMap.set(b.carType, v);
    }

    const staffPerformance = staffUsers.map((st) => ({
      id: st.id,
      name: st.name,
      employeeCode: st.staffProfile?.employeeCode ?? "—",
      title: st.staffProfile?.title ?? "Team Member",
      assigned: st.staffAssignments.length,
      inProgress: st.staffAssignments.filter((a) => a.status === "IN_PROGRESS").length,
      completed: st.staffAssignments.filter((a) => a.status === "COMPLETED").length,
    }));

    const byService = Array.from(serviceMap.values())
      .map((item) => ({
        name: item.name,
        bookings: item.bookings,
        revenue: canViewFinancials ? item.revenue : null,
      }))
      .sort((a, b) => b.bookings - a.bookings);

    const byVehicle = Array.from(vehicleMap.values()).map((item) => ({
      carType: item.carType,
      bookings: item.bookings,
      revenue: canViewFinancials ? item.revenue : null,
    }));

    const totalCollected = canViewFinancials
      ? payments.reduce((sum, p) => sum + p.amount, 0)
      : null;

    if (format === "csv") {
      if (!hasPermission(user, "reports.export")) {
        return NextResponse.json({ error: "Forbidden. Missing reports.export permission." }, { status: 403 });
      }
      await writeAuditLog({
        user,
        action: "REPORT_EXPORTED",
        entityType: "Report",
        metadata: { includeFinancials: canViewFinancials },
        req,
      });
      const headers = canViewFinancials
        ? ["Service", "Bookings", "Revenue"]
        : ["Service", "Bookings"];
      const rows = byService.map((r) =>
        (canViewFinancials ? [r.name, r.bookings, r.revenue ?? 0] : [r.name, r.bookings])
          .map(csvEscape)
          .join(",")
      );
      return new NextResponse([headers.map(csvEscape).join(","), ...rows].join("\r\n"), {
        status: 200,
        headers: {
          "Content-Type": "text/csv; charset=utf-8",
          "Content-Disposition": `attachment; filename="Mahaal-syndicate-report-${new Date().toISOString().slice(0, 10)}.csv"`,
        },
      });
    }

    return NextResponse.json({
      canViewFinancials,
      summary: {
        totalBookings: bookings.length,
        completedBookings: bookings.filter((b) => b.status === "COMPLETED").length,
        cancelledBookings: bookings.filter((b) => b.status === "CANCELLED").length,
        totalCollected,
      },
      byService,
      byVehicle,
      staffPerformance,
    });
  } catch (err) {
    return jsonError(err, "Failed to generate reports.");
  }
}
