import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/auth";
import { serviceSchema, slugify } from "@/lib/validation";
import { writeAuditLog } from "@/lib/audit";
import { csrfForbiddenResponse, jsonError, verifySameOrigin } from "@/lib/security";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!verifySameOrigin(req)) return csrfForbiddenResponse();
  const { user, error } = await requirePermission("services.edit");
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

    const before = await prisma.service.findUnique({ where: { id } });
    if (!before) return NextResponse.json({ error: "Service not found." }, { status: 404 });

    const data: Record<string, unknown> = { ...parsed.data };
    if (parsed.data.highlights !== undefined) {
      data.highlights = JSON.stringify(parsed.data.highlights);
    }
    if (parsed.data.slug !== undefined && !parsed.data.slug) {
      delete data.slug;
    } else if (parsed.data.slug) {
      data.slug = slugify(parsed.data.slug);
    }

    const updated = await prisma.service.update({ where: { id }, data });

    // Sync ServicePricing rows
    const tiers = [
      { carType: "HATCHBACK", price: updated.priceHatchback },
      { carType: "SEDAN", price: updated.priceSedan },
      { carType: "SUV", price: updated.priceSuv },
      { carType: "LUXURY", price: updated.priceLuxury },
    ];
    for (const tier of tiers) {
      await prisma.servicePricing.upsert({
        where: { serviceId_carType: { serviceId: updated.id, carType: tier.carType } },
        update: { price: tier.price, durationMinutes: updated.durationMinutes },
        create: {
          serviceId: updated.id,
          carType: tier.carType,
          price: tier.price,
          durationMinutes: updated.durationMinutes,
        },
      });
    }

    const priceChanged =
      before.priceHatchback !== updated.priceHatchback ||
      before.priceSedan !== updated.priceSedan ||
      before.priceSuv !== updated.priceSuv ||
      before.priceLuxury !== updated.priceLuxury;

    await writeAuditLog({
      user,
      action: priceChanged ? "SERVICE_PRICE_CHANGED" : "SERVICE_UPDATED",
      entityType: "Service",
      entityId: updated.id,
      metadata: {
        name: updated.name,
        oldPrices: {
          HATCHBACK: before.priceHatchback,
          SEDAN: before.priceSedan,
          SUV: before.priceSuv,
          LUXURY: before.priceLuxury,
        },
        newPrices: {
          HATCHBACK: updated.priceHatchback,
          SEDAN: updated.priceSedan,
          SUV: updated.priceSuv,
          LUXURY: updated.priceLuxury,
        },
      },
      req,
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
  const { user, error } = await requirePermission("services.delete");
  if (error) return error;

  try {
    const { id } = await context.params;
    const deleted = await prisma.service.delete({ where: { id } });

    await writeAuditLog({
      user,
      action: "SERVICE_DELETED",
      entityType: "Service",
      entityId: id,
      metadata: { name: deleted.name },
      req,
    });

    revalidatePath("/");
    revalidatePath("/services");
    revalidatePath("/book");
    return NextResponse.json({ ok: true });
  } catch (err) {
    return jsonError(err, "Failed to delete service.");
  }
}
