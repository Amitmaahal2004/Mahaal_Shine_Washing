import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { serviceSchema, slugify } from "@/lib/validation";
import { parseHighlights } from "@/lib/format";
import {
  csrfForbiddenResponse,
  jsonError,
  verifySameOrigin,
} from "@/lib/security";

export async function GET() {
  const { error } = await requireAdmin();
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
  const { error } = await requireAdmin();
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
    const created = await prisma.service.create({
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
