import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { getPublicSettings } from "@/lib/data";
import { siteSettingsSchema } from "@/lib/validation";
import {
  csrfForbiddenResponse,
  jsonError,
  verifySameOrigin,
} from "@/lib/security";

export async function GET() {
  const { error } = await requireAdmin();
  if (error) return error;

  const settings = await getPublicSettings();
  return NextResponse.json({ settings });
}

export async function PATCH(req: Request) {
  if (!verifySameOrigin(req)) return csrfForbiddenResponse();
  const { error } = await requireAdmin();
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

    revalidatePath("/", "layout");
    revalidatePath("/book");
    revalidatePath("/track");
    revalidatePath("/services");

    return NextResponse.json({ settings: updated });
  } catch (err) {
    return jsonError(err, "Failed to update settings.");
  }
}
