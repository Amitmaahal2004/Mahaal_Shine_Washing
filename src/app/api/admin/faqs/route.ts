import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/auth";
import { faqItemSchema } from "@/lib/validation";
import { writeAuditLog } from "@/lib/audit";
import { csrfForbiddenResponse, jsonError, verifySameOrigin } from "@/lib/security";

export async function GET() {
  const { error } = await requirePermission("website_content.view");
  if (error) return error;
  const faqs = await prisma.faqItem.findMany({ orderBy: { sortOrder: "asc" } });
  return NextResponse.json({ faqs });
}

export async function POST(req: Request) {
  if (!verifySameOrigin(req)) return csrfForbiddenResponse();
  const { user, error } = await requirePermission("website_content.create");
  if (error) return error;

  try {
    const body = await req.json();
    const parsed = faqItemSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid FAQ item." },
        { status: 400 }
      );
    }
    const faq = await prisma.faqItem.create({ data: parsed.data });
    await writeAuditLog({ user, action: "FAQ_CREATED", entityType: "FaqItem", entityId: faq.id, req });
    revalidatePath("/");
    return NextResponse.json({ faq }, { status: 201 });
  } catch (err) {
    return jsonError(err, "Failed to create FAQ.");
  }
}
