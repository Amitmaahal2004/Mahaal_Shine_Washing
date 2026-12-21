import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { galleryItemSchema } from "@/lib/validation";
import {
  csrfForbiddenResponse,
  jsonError,
  verifySameOrigin,
} from "@/lib/security";

export async function GET() {
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    const items = await prisma.galleryItem.findMany({
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    });
    return NextResponse.json({ items });
  } catch (err) {
    return jsonError(err, "Failed to load gallery items.");
  }
}

export async function POST(req: Request) {
  if (!verifySameOrigin(req)) return csrfForbiddenResponse();
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    const body = await req.json();
    const parsed = galleryItemSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid gallery item." },
        { status: 400 }
      );
    }

    const item = await prisma.galleryItem.create({
      data: {
        title: parsed.data.title,
        caption: parsed.data.caption || null,
        category: parsed.data.category,
        mediaType: parsed.data.mediaType,
        imageUrl: parsed.data.imageUrl,
        afterImageUrl: parsed.data.afterImageUrl || null,
        videoUrl: parsed.data.videoUrl || null,
        vehicleLabel: parsed.data.vehicleLabel || null,
        isFeatured: parsed.data.isFeatured,
        isActive: parsed.data.isActive,
        sortOrder: parsed.data.sortOrder,
      },
    });
    revalidatePath("/");
    return NextResponse.json({ item }, { status: 201 });
  } catch (err) {
    return jsonError(err, "Failed to create gallery item.");
  }
}
