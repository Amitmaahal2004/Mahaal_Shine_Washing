import { prisma } from "@/lib/prisma";
import { getPublicSettings } from "@/lib/data";
import { BookingsManager } from "@/components/admin/BookingsManager";

export default async function AdminBookingsPage() {
  const [settings, services, slots] = await Promise.all([
    getPublicSettings(),
    prisma.service.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      select: { id: true, name: true },
    }),
    prisma.timeSlot.findMany({
      orderBy: [{ sortOrder: "asc" }, { startTime: "asc" }],
      select: { id: true, label: true },
    }),
  ]);

  return (
    <BookingsManager
      currencySymbol={settings.currencySymbol}
      currencyCode={settings.currencyCode}
      whatsappNumber={settings.whatsappNumber}
      services={services}
      slots={slots}
    />
  );
}
