import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/auth";
import { galleryItemSchema } from "@/lib/validation";
import { writeAuditLog } from "@/lib/audit";
import { csrfForbiddenResponse, jsonError, verifySameOrigin } from "@/lib/security";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!verifySameOrigin(req)) return csrfForbiddenResponse();
  const { user, error } = await requirePermission("gallery.edit");
  if (error) return error;

  try {
    const { id } = await context.params;
    const body = await req.json();
    const parsed = galleryItemSchema.partial().safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid gallery update." },
        { status: 400 }
      );
    }
    const item = await prisma.galleryItem.update({
      where: { id },
      data: parsed.data,
    });
    await writeAuditLog({
      user,
      action: "GALLERY_ITEM_UPDATED",
      entityType: "GalleryItem",
      entityId: item.id,
      metadata: { title: item.title },
      req,
    });
    revalidatePath("/");
    return NextResponse.json({ item });
  } catch (err) {
    return jsonError(err, "Failed to update gallery item.");
  }
}

export async function DELETE(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!verifySameOrigin(req)) return csrfForbiddenResponse();
  const { user, error } = await requirePermission("gallery.delete");
  if (error) return error;

  try {
    const { id } = await context.params;
    const deleted = await prisma.galleryItem.delete({ where: { id } });
    await writeAuditLog({
      user,
      action: "GALLERY_ITEM_DELETED",
      entityType: "GalleryItem",
      entityId: id,
      metadata: { title: deleted.title },
      req,
    });
    revalidatePath("/");
    return NextResponse.json({ ok: true });
  } catch (err) {
    return jsonError(err, "Failed to delete gallery item.");
  }
}
