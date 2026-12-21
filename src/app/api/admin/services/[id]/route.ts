import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { serviceSchema, slugify } from "@/lib/validation";
import {
  csrfForbiddenResponse,
  jsonError,
  verifySameOrigin,
} from "@/lib/security";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!verifySameOrigin(req)) return csrfForbiddenResponse();
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    const { id } = await context.params;
    const body = await req.json();
    const parsed = serviceSchema.partial().safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid service update." },
        { status: 400 }
      );
    }

    const data: Record<string, unknown> = { ...parsed.data };
    if (parsed.data.highlights !== undefined) {
      data.highlights = JSON.stringify(parsed.data.highlights);
    }
    if (parsed.data.slug !== undefined && !parsed.data.slug) {
      delete data.slug;
    } else if (parsed.data.name && parsed.data.slug === undefined) {
      // Keep existing slug unless explicitly changed to preserve SEO URLs
    } else if (parsed.data.slug) {
      data.slug = slugify(parsed.data.slug);
    }

    const updated = await prisma.service.update({
      where: { id },
      data,
    });

    revalidatePath("/");
    revalidatePath("/services");
    revalidatePath(`/services/${updated.slug}`);
    revalidatePath("/book");

    return NextResponse.json({ service: updated });
  } catch (err) {
    return jsonError(err, "Failed to update service.");
  }
}

export async function DELETE(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!verifySameOrigin(req)) return csrfForbiddenResponse();
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    const { id } = await context.params;
    await prisma.service.delete({ where: { id } });
    revalidatePath("/");
    revalidatePath("/services");
    revalidatePath("/book");
    return NextResponse.json({ ok: true });
  } catch (err) {
    return jsonError(err, "Failed to delete service.");
  }
}
