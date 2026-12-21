import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/auth";
import { testimonialSchema } from "@/lib/validation";
import { writeAuditLog } from "@/lib/audit";
import { csrfForbiddenResponse, jsonError, verifySameOrigin } from "@/lib/security";

export async function GET() {
  const { error } = await requirePermission("testimonials.view");
  if (error) return error;

  try {
    const testimonials = await prisma.testimonial.findMany({
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    });
    return NextResponse.json({ testimonials });
  } catch (err) {
    return jsonError(err, "Failed to load testimonials.");
  }
}

export async function POST(req: Request) {
  if (!verifySameOrigin(req)) return csrfForbiddenResponse();
  const { user, error } = await requirePermission("testimonials.create");
  if (error) return error;

  try {
    const body = await req.json();
    const parsed = testimonialSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid testimonial." },
        { status: 400 }
      );
    }
    const testimonial = await prisma.testimonial.create({
      data: {
        customerName: parsed.data.customerName,
        vehicle: parsed.data.vehicle,
        serviceName: parsed.data.serviceName || null,
        rating: parsed.data.rating,
        quote: parsed.data.quote,
        isFeatured: parsed.data.isFeatured,
        isActive: parsed.data.isActive,
        sortOrder: parsed.data.sortOrder,
      },
    });
    await writeAuditLog({
      user,
      action: "TESTIMONIAL_CREATED",
      entityType: "Testimonial",
      entityId: testimonial.id,
      metadata: { customerName: testimonial.customerName },
      req,
    });
    revalidatePath("/");
    return NextResponse.json({ testimonial }, { status: 201 });
  } catch (err) {
    return jsonError(err, "Failed to create testimonial.");
  }
}
