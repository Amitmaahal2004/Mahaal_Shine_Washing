import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { updateProfileSchema } from "@/lib/validation";
import { normalizeMobile } from "@/lib/format";
import { writeAuditLog } from "@/lib/audit";
import { csrfForbiddenResponse, jsonError, verifySameOrigin } from "@/lib/security";

export async function GET() {
  const { user, error } = await requireAuth();
  if (error) return error;

  const [customer, staff] = await Promise.all([
    prisma.customer.findUnique({ where: { userId: user.id } }),
    prisma.staffProfile.findUnique({ where: { userId: user.id } }),
  ]);

  return NextResponse.json({ user, customer, staff });
}

export async function PATCH(req: Request) {
  if (!verifySameOrigin(req)) return csrfForbiddenResponse();
  const { user, error } = await requireAuth();
  if (error) return error;

  try {
    const body = await req.json();
    const parsed = updateProfileSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid profile data." },
        { status: 400 }
      );
    }

    const mobile = parsed.data.mobile ? normalizeMobile(parsed.data.mobile) : undefined;
    if (mobile) {
      const taken = await prisma.user.findFirst({
        where: { mobile, id: { not: user.id } },
        select: { id: true },
      });
      if (taken) {
        return NextResponse.json(
          { error: "That mobile number is already linked to another account." },
          { status: 409 }
        );
      }
    }

    const updated = await prisma.user.update({
      where: { id: user.id },
      data: {
        name: parsed.data.name,
        ...(mobile ? { mobile } : {}),
      },
      select: { id: true, name: true, email: true, mobile: true, avatarUrl: true },
    });

    const customer = await prisma.customer.findUnique({ where: { userId: user.id } });
    if (customer) {
      await prisma.customer.update({
        where: { id: customer.id },
        data: {
          name: parsed.data.name,
          ...(mobile ? { mobile } : {}),
          ...(parsed.data.address !== undefined ? { address: parsed.data.address } : {}),
          ...(parsed.data.vehicleNotes !== undefined
            ? { vehicleNotes: parsed.data.vehicleNotes }
            : {}),
        },
      });
    }

    await writeAuditLog({
      user,
      action: "PROFILE_UPDATED",
      entityType: "User",
      entityId: user.id,
      req,
    });

    return NextResponse.json({ user: updated });
  } catch (err) {
    return jsonError(err, "Failed to update profile.");
  }
}
