import { prisma } from "@/lib/prisma";
import { getPublicSettings } from "@/lib/data";
import { getCurrentUser } from "@/lib/auth";
import { hasAnyPermission, hasPermission } from "@/lib/rbac";
import { BookingsManager } from "@/components/admin/BookingsManager";

export default async function AdminBookingsPage() {
  const user = await getCurrentUser();
  const canCreate = Boolean(user && hasPermission(user, "bookings.create"));
  const canEdit = Boolean(user && hasPermission(user, "bookings.edit"));
  const canDelete = Boolean(user && hasPermission(user, "bookings.delete"));
  const canManage = Boolean(user && hasAnyPermission(user, ["bookings.manage", "staff.manage"]));
  const canExport = Boolean(user && hasPermission(user, "bookings.export"));

  const [settings, services, slots, staffOptions] = await Promise.all([
    getPublicSettings(),
    prisma.service.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      select: { id: true, name: true },
    }),
    prisma.timeSlot.findMany({
      orderBy: [{ sortOrder: "asc" }, { startTime: "asc" }],
      select: { id: true, label: true },
    }),
    canManage
      ? prisma.user.findMany({
          where: { accountType: { in: ["STAFF", "ADMIN"] }, isActive: true },
          orderBy: { name: "asc" },
          select: { id: true, name: true, email: true },
        })
      : Promise.resolve([]),
  ]);

  return (
    <BookingsManager
      currencySymbol={settings.currencySymbol}
      currencyCode={settings.currencyCode}
      whatsappNumber={settings.whatsappNumber}
      services={services}
      slots={slots}
      staffOptions={staffOptions}
      permissions={{ canCreate, canEdit, canDelete, canManage, canExport }}
    />
  );
}
