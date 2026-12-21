import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  attachSessionCookie,
  createSession,
  generateOpaqueToken,
  getUserWithPermissionsById,
  hashPassword,
} from "@/lib/auth";
import { registerCustomerSchema } from "@/lib/validation";
import { getCanonicalMobile, getMobileLookupVariants } from "@/lib/format";
import { writeAuditLog } from "@/lib/audit";
import { createNotification, sendEmailIfConfigured } from "@/lib/notifications";
import {
  checkRateLimit,
  csrfForbiddenResponse,
  getClientIp,
  jsonError,
  rateLimitResponse,
  verifySameOrigin,
} from "@/lib/security";

export async function POST(req: Request) {
  if (!verifySameOrigin(req)) return csrfForbiddenResponse();

  const ip = getClientIp(req);
  const rl = checkRateLimit({
    key: `register:${ip}`,
    limit: 6,
    windowMs: 15 * 60 * 1000,
  });
  if (!rl.allowed) return rateLimitResponse(rl.resetAt);

  try {
    const body = await req.json();
    const parsed = registerCustomerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message ?? "Please check your registration details.",
          fieldErrors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const email = parsed.data.email.toLowerCase();
    const mobile = getCanonicalMobile(parsed.data.mobile);
    const mobileVariants = getMobileLookupVariants(parsed.data.mobile);

    const existing = await prisma.user.findFirst({
      where: { OR: [{ email }, { mobile: { in: mobileVariants } }] },
      select: { id: true, email: true, mobile: true },
    });
    if (existing) {
      return NextResponse.json(
        {
          error:
            existing.email === email
              ? "An account with this email already exists."
              : "An account with this mobile number already exists.",
        },
        { status: 409 }
      );
    }

    const customerRole = await prisma.role.findUnique({ where: { slug: "customer" } });
    if (!customerRole) {
      return NextResponse.json(
        { error: "Customer role is not initialized. Please contact studio support." },
        { status: 500 }
      );
    }

    const passwordHash = await hashPassword(parsed.data.password);
    const verifyToken = generateOpaqueToken(24);

    // Public signup is strictly CUSTOMER only — never accepts role or accountType from client
    const user = await prisma.$transaction(async (tx) => {
      const created = await tx.user.create({
        data: {
          name: parsed.data.name,
          email,
          mobile,
          passwordHash,
          accountType: "CUSTOMER",
          isActive: true,
          emailVerified: false,
          emailVerifyToken: verifyToken,
          termsAcceptedAt: new Date(),
        },
      });

      await tx.userRole.create({
        data: { userId: created.id, roleId: customerRole.id },
      });

      // Link any existing guest Customer record matching this mobile (with or without country code)
      const guestCustomer = await tx.customer.findFirst({
        where: { mobile: { in: mobileVariants }, userId: null },
        orderBy: { createdAt: "asc" },
      });
      if (guestCustomer) {
        await tx.customer.update({
          where: { id: guestCustomer.id },
          data: { userId: created.id, name: parsed.data.name, email },
        });
      } else {
        await tx.customer.create({
          data: {
            userId: created.id,
            name: parsed.data.name,
            mobile,
            email,
          },
        });
      }

      return created;
    });

    const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
    const verifyUrl = `${baseUrl}/api/auth/verify-email?token=${encodeURIComponent(verifyToken)}`;
    await sendEmailIfConfigured({
      to: email,
      subject: "Verify your Mahaal Syndicate account",
      html: `<p>Welcome ${parsed.data.name},</p><p>Verify your email by clicking <a href="${verifyUrl}">this link</a>.</p>`,
      text: `Welcome ${parsed.data.name}! Verify your email here: ${verifyUrl}`,
    });

    await createNotification({
      userId: user.id,
      type: "ANNOUNCEMENT",
      title: "Welcome to Mahaal Syndicate",
      message: "Your customer portal is active. Track bookings, view invoices, and rebook faster.",
    });

    const { rawToken, maxAge } = await createSession({ userId: user.id, req });
    const fullUser = await getUserWithPermissionsById(user.id);

    await writeAuditLog({
      user: fullUser,
      action: "CUSTOMER_REGISTERED",
      entityType: "User",
      entityId: user.id,
      metadata: { email, mobile },
      req,
    });

    const res = NextResponse.json(
      { user: fullUser, redirectPath: "/dashboard" },
      { status: 201 }
    );
    attachSessionCookie(res, rawToken, maxAge);
    return res;
  } catch (err) {
    return jsonError(err, "Registration failed. Please try again.");
  }
}
