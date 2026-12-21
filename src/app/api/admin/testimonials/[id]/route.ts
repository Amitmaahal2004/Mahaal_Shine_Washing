import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/auth";
import { testimonialSchema } from "@/lib/validation";
import { writeAuditLog } from "@/lib/audit";
import { csrfForbiddenResponse, jsonError, verifySameOrigin } from "@/lib/security";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!verifySameOrigin(req)) return csrfForbiddenResponse();
  const { user, error } = await requirePermission("testimonials.edit");
  if (error) return error;

  try {
    const { id } = await context.params;
    const body = await req.json();
    const parsed = testimonialSchema.partial().safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid testimonial update." },
        { status: 400 }
      );
    }
    const testimonial = await prisma.testimonial.update({
      where: { id },
      data: parsed.data,
    });
    await writeAuditLog({
      user,
      action: "TESTIMONIAL_UPDATED",
      entityType: "Testimonial",
      entityId: testimonial.id,
      req,
    });
    revalidatePath("/");
    return NextResponse.json({ testimonial });
  } catch (err) {
    return jsonError(err, "Failed to update testimonial.");
  }
}

export async function DELETE(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!verifySameOrigin(req)) return csrfForbiddenResponse();
  const { user, error } = await requirePermission("testimonials.delete");
  if (error) return error;

  try {
    const { id } = await context.params;
    await prisma.testimonial.delete({ where: { id } });
    await writeAuditLog({
      user,
      action: "TESTIMONIAL_DELETED",
      entityType: "Testimonial",
      entityId: id,
      req,
    });
    revalidatePath("/");
    return NextResponse.json({ ok: true });
  } catch (err) {
    return jsonError(err, "Failed to delete testimonial.");
  }
}
