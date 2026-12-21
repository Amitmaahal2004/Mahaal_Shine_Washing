import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/auth";
import { getPublicSettings } from "@/lib/data";
import { siteSettingsSchema } from "@/lib/validation";
import { writeAuditLog } from "@/lib/audit";
import { csrfForbiddenResponse, jsonError, verifySameOrigin } from "@/lib/security";

export async function GET() {
  const { error } = await requirePermission("settings.view");
  if (error) return error;

  const settings = await getPublicSettings();
  return NextResponse.json({ settings });
}

export async function PATCH(req: Request) {
  if (!verifySameOrigin(req)) return csrfForbiddenResponse();
  const { user, error } = await requirePermission("settings.edit");
  if (error) return error;

  try {
    const body = await req.json();
    const parsed = siteSettingsSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid settings values." },
        { status: 400 }
      );
    }

    const updated = await prisma.siteSetting.upsert({
      where: { id: 1 },
      update: {
        ...parsed.data,
        whatsappNumber: parsed.data.whatsappNumber.replace(/[^\d]/g, ""),
        heroVideoUrl: parsed.data.heroVideoUrl || null,
      },
      create: {
        id: 1,
        ...parsed.data,
        whatsappNumber: parsed.data.whatsappNumber.replace(/[^\d]/g, ""),
        heroVideoUrl: parsed.data.heroVideoUrl || null,
      },
    });

    await writeAuditLog({
      user,
      action: "SETTINGS_UPDATED",
      entityType: "SiteSetting",
      entityId: "1",
      metadata: { brandName: updated.brandName, taxEnabled: updated.taxEnabled, taxRatePercent: updated.taxRatePercent },
      req,
    });

    revalidatePath("/", "layout");
    revalidatePath("/book");
    revalidatePath("/track");
    revalidatePath("/services");

    return NextResponse.json({ settings: updated });
  } catch (err) {
    return jsonError(err, "Failed to update settings.");
  }
}
