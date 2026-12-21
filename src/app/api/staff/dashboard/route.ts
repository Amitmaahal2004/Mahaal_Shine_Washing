import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireDashboardRole } from "@/lib/auth";
import { hasPermission } from "@/lib/rbac";
import { getTodayDateString } from "@/lib/format";
import { jsonError } from "@/lib/security";

export async function GET() {
  const { user, error } = await requireDashboardRole(["STAFF", "ADMIN"]);
  if (error) return error;

  try {
    const today = getTodayDateString();
    const canUploadPhotos = hasPermission(user, "gallery.create") || hasPermission(user, "bookings.edit");

    const assignments = await prisma.staffAssignment.findMany({
      where: {
        staffUserId: user.id,
        status: { not: "REMOVED" },
      },
      include: {
        booking: true,
      },
      orderBy: [{ booking: { bookingDate: "asc" } }, { createdAt: "desc" }],
    });

    const jobs = assignments.map((a) => ({
      assignmentId: a.id,
      roleInJob: a.roleInJob,
      assignmentStatus: a.status,
      startedAt: a.startedAt,
      completedAt: a.completedAt,
      booking: {
        id: a.booking.id,
        bookingCode: a.booking.bookingCode,
        customerName: a.booking.customerName,
        mobile: a.booking.mobile,
        carBrand: a.booking.carBrand,
        carModel: a.booking.carModel,
        carType: a.booking.carType,
        serviceName: a.booking.serviceName,
        bookingDate: a.booking.bookingDate,
        timeSlotLabel: a.booking.timeSlotLabel,
        notes: a.booking.notes,
        staffNotes: a.booking.staffNotes,
        beforePhotoUrl: a.booking.beforePhotoUrl,
        afterPhotoUrl: a.booking.afterPhotoUrl,
        status: a.booking.status,
      },
    }));

    const stats = {
      assigned: jobs.length,
      today: jobs.filter((j) => j.booking.bookingDate === today).length,
      pending: jobs.filter((j) => ["PENDING", "CONFIRMED", "VEHICLE_RECEIVED"].includes(j.booking.status)).length,
      inProgress: jobs.filter((j) => j.booking.status === "WASHING_IN_PROGRESS").length,
      completed: jobs.filter((j) => j.booking.status === "COMPLETED").length,
    };

    const unreadNotifications = await prisma.notification.count({
      where: {
        isRead: false,
        OR: [{ userId: user.id }, { targetRole: { in: ["STAFF", "ALL"] } }],
      },
    });

    return NextResponse.json({
      stats,
      jobs,
      canUploadPhotos,
      unreadNotifications,
      today,
    });
  } catch (err) {
    return jsonError(err, "Failed to load staff dashboard.");
  }
}
