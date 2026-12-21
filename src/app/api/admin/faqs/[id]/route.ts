import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/auth";
import { faqItemSchema } from "@/lib/validation";
import { writeAuditLog } from "@/lib/audit";
import { csrfForbiddenResponse, jsonError, verifySameOrigin } from "@/lib/security";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!verifySameOrigin(req)) return csrfForbiddenResponse();
  const { user, error } = await requirePermission("website_content.edit");
  if (error) return error;

  try {
    const { id } = await context.params;
    const body = await req.json();
    const parsed = faqItemSchema.partial().safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid FAQ update." },
        { status: 400 }
      );
    }
    const faq = await prisma.faqItem.update({ where: { id }, data: parsed.data });
    await writeAuditLog({ user, action: "FAQ_UPDATED", entityType: "FaqItem", entityId: id, req });
    revalidatePath("/");
    return NextResponse.json({ faq });
  } catch (err) {
    return jsonError(err, "Failed to update FAQ.");
  }
}

export async function DELETE(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!verifySameOrigin(req)) return csrfForbiddenResponse();
  const { user, error } = await requirePermission("website_content.delete");
  if (error) return error;

  try {
    const { id } = await context.params;
    await prisma.faqItem.delete({ where: { id } });
    await writeAuditLog({ user, action: "FAQ_DELETED", entityType: "FaqItem", entityId: id, req });
    revalidatePath("/");
    return NextResponse.json({ ok: true });
  } catch (err) {
    return jsonError(err, "Failed to delete FAQ.");
  }
}
