import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/auth";
import { serviceSchema, slugify } from "@/lib/validation";
import { parseHighlights } from "@/lib/format";
import { writeAuditLog } from "@/lib/audit";
import { csrfForbiddenResponse, jsonError, verifySameOrigin } from "@/lib/security";

export async function GET() {
  const { error } = await requirePermission("services.view");
  if (error) return error;

  try {
    const services = await prisma.service.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    });
    return NextResponse.json({
      services: services.map((s) => ({
        ...s,
        highlightsList: parseHighlights(s.highlights),
      })),
    });
  } catch (err) {
    return jsonError(err, "Failed to load services.");
  }
}

export async function POST(req: Request) {
  if (!verifySameOrigin(req)) return csrfForbiddenResponse();
  const { user, error } = await requirePermission("services.create");
  if (error) return error;

  try {
    const body = await req.json();
    const parsed = serviceSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid service details." },
        { status: 400 }
      );
    }

    const slug = parsed.data.slug || slugify(parsed.data.name);
    const created = await prisma.$transaction(async (tx) => {
      const svc = await tx.service.create({
        data: {
          name: parsed.data.name,
          slug,
          shortDescription: parsed.data.shortDescription,
          description: parsed.data.description,
          category: parsed.data.category,
          imageUrl: parsed.data.imageUrl,
          durationMinutes: parsed.data.durationMinutes,
          highlights: JSON.stringify(parsed.data.highlights),
          priceHatchback: parsed.data.priceHatchback,
          priceSedan: parsed.data.priceSedan,
          priceSuv: parsed.data.priceSuv,
          priceLuxury: parsed.data.priceLuxury,
          isFeatured: parsed.data.isFeatured,
          isActive: parsed.data.isActive,
          sortOrder: parsed.data.sortOrder,
        },
      });
      await tx.servicePricing.createMany({
        data: [
          { serviceId: svc.id, carType: "HATCHBACK", price: svc.priceHatchback, durationMinutes: svc.durationMinutes },
          { serviceId: svc.id, carType: "SEDAN", price: svc.priceSedan, durationMinutes: svc.durationMinutes },
          { serviceId: svc.id, carType: "SUV", price: svc.priceSuv, durationMinutes: svc.durationMinutes },
          { serviceId: svc.id, carType: "LUXURY", price: svc.priceLuxury, durationMinutes: svc.durationMinutes },
        ],
      });
      return svc;
    });

    await writeAuditLog({
      user,
      action: "SERVICE_CREATED",
      entityType: "Service",
      entityId: created.id,
      metadata: {
        name: created.name,
        prices: {
          HATCHBACK: created.priceHatchback,
          SEDAN: created.priceSedan,
          SUV: created.priceSuv,
          LUXURY: created.priceLuxury,
        },
      },
      req,
    });

    revalidatePath("/");
    revalidatePath("/services");
    revalidatePath("/book");
    revalidatePath("/sitemap.xml");

    return NextResponse.json(
      { service: { ...created, highlightsList: parsed.data.highlights } },
      { status: 201 }
    );
  } catch (err) {
    return jsonError(err, "Failed to create service.");
  }
}
