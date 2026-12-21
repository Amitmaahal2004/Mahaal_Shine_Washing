import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { generateOpaqueToken, hashOpaqueToken } from "@/lib/auth";
import { forgotPasswordSchema } from "@/lib/validation";
import { createNotification, sendEmailIfConfigured } from "@/lib/notifications";
import { writeAuditLog } from "@/lib/audit";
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
    key: `forgot:${ip}`,
    limit: 6,
    windowMs: 15 * 60 * 1000,
  });
  if (!rl.allowed) return rateLimitResponse(rl.resetAt);

  try {
    const body = await req.json();
    const parsed = forgotPasswordSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Enter a valid email address." },
        { status: 400 }
      );
    }

    const email = parsed.data.email.toLowerCase();
    const user = await prisma.user.findUnique({ where: { email } });
    const neutralMessage =
      "If an account exists for that email address, a password reset link has been sent.";

    if (!user || !user.isActive || user.isBlocked) {
      return NextResponse.json({ message: neutralMessage });
    }

    const rawToken = generateOpaqueToken(32);
    const tokenHash = hashOpaqueToken(rawToken);
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

    // Invalidate previous unused reset tokens for this user
    await prisma.passwordResetToken.updateMany({
      where: { userId: user.id, usedAt: null },
      data: { usedAt: new Date() },
    });

    await prisma.passwordResetToken.create({
      data: { userId: user.id, tokenHash, expiresAt },
    });

    const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
    const resetUrl = `${baseUrl}/reset-password?token=${encodeURIComponent(rawToken)}`;

    const emailResult = await sendEmailIfConfigured({
      to: user.email,
      subject: "Reset your Mahaal Syndicate password",
      html: `<p>Hi ${user.name},</p><p>Click below to reset your password (link expires in 1 hour):</p><p><a href="${resetUrl}">${resetUrl}</a></p>`,
      text: `Hi ${user.name}, reset your password using this link (expires in 1 hour): ${resetUrl}`,
    });

    await createNotification({
      userId: user.id,
      type: "PASSWORD_RESET",
      title: "Password Reset Requested",
      message: "A password reset link was requested for your account. If this wasn't you, contact support.",
      channel: emailResult.delivered ? "EMAIL" : "IN_APP",
    });

    await writeAuditLog({
      userId: user.id,
      userEmail: user.email,
      userRole: user.accountType,
      action: "PASSWORD_RESET_REQUESTED",
      entityType: "User",
      entityId: user.id,
      req,
    });

    return NextResponse.json({
      message: neutralMessage,
      // Only expose reset URL in local non-production dev when no SMTP/Resend provider is configured
      ...(process.env.NODE_ENV !== "production" && !emailResult.delivered
        ? { devResetUrl: resetUrl }
        : {}),
    });
  } catch (err) {
    return jsonError(err, "Unable to process password reset request.");
  }
}
