import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/auth";
import { getPublicSettings } from "@/lib/data";
import { getWebsiteSections } from "@/lib/cms";
import { cmsUpdateSchema } from "@/lib/validation";
import { writeAuditLog } from "@/lib/audit";
import { csrfForbiddenResponse, jsonError, verifySameOrigin } from "@/lib/security";

export async function GET() {
  const { error } = await requirePermission("website_content.view");
  if (error) return error;

  const [settings, sections, faqs] = await Promise.all([
    getPublicSettings(),
    getWebsiteSections(),
    prisma.faqItem.findMany({ orderBy: { sortOrder: "asc" } }),
  ]);

  return NextResponse.json({ settings, sections, faqs });
}

export async function PATCH(req: Request) {
  if (!verifySameOrigin(req)) return csrfForbiddenResponse();
  const { user, error } = await requirePermission("website_content.edit");
  if (error) return error;

  try {
    const body = await req.json();
    const parsed = cmsUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid website content." },
        { status: 400 }
      );
    }

    const { aboutHighlights, aboutStats, whyChooseItems, navLinks, sections, ...scalar } =
      parsed.data;

    const updateData: Record<string, unknown> = { ...scalar };
    if (aboutHighlights !== undefined) updateData.aboutHighlightsJson = JSON.stringify(aboutHighlights);
    if (aboutStats !== undefined) updateData.aboutStatsJson = JSON.stringify(aboutStats);
    if (whyChooseItems !== undefined) updateData.whyChooseJson = JSON.stringify(whyChooseItems);
    if (navLinks !== undefined) updateData.navLinksJson = JSON.stringify(navLinks);

    await prisma.$transaction(async (tx) => {
      if (Object.keys(updateData).length > 0) {
        await tx.siteSetting.upsert({
          where: { id: 1 },
          update: updateData,
          create: { id: 1, ...updateData },
        });
      }
      if (sections && sections.length > 0) {
        for (const sec of sections) {
          await tx.websiteSection.updateMany({
            where: { key: sec.key },
            data: { isEnabled: sec.isEnabled, sortOrder: sec.sortOrder },
          });
        }
      }
    });

    await writeAuditLog({
      user,
      action: "WEBSITE_CONTENT_UPDATED",
      entityType: "SiteSetting",
      entityId: "1",
      metadata: { fields: Object.keys(parsed.data) },
      req,
    });

    revalidatePath("/", "layout");
    revalidatePath("/services");
    revalidatePath("/book");
    revalidatePath("/track");

    return NextResponse.json({ ok: true });
  } catch (err) {
    return jsonError(err, "Failed to update website content.");
  }
}
