import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashOpaqueToken, hashPassword, revokeAllUserSessions } from "@/lib/auth";
import { resetPasswordSchema } from "@/lib/validation";
import { writeAuditLog } from "@/lib/audit";
import { createNotification } from "@/lib/notifications";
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
    key: `reset:${ip}`,
    limit: 10,
    windowMs: 15 * 60 * 1000,
  });
  if (!rl.allowed) return rateLimitResponse(rl.resetAt);

  try {
    const body = await req.json();
    const parsed = resetPasswordSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid reset request." },
        { status: 400 }
      );
    }

    const tokenHash = hashOpaqueToken(parsed.data.token);
    const record = await prisma.passwordResetToken.findUnique({
      where: { tokenHash },
      include: { user: true },
    });

    if (!record || record.usedAt || record.expiresAt <= new Date()) {
      return NextResponse.json(
        { error: "This reset link is invalid or has expired. Please request a new one." },
        { status: 400 }
      );
    }

    const newHash = await hashPassword(parsed.data.password);

    await prisma.$transaction([
      prisma.user.update({
        where: { id: record.userId },
        data: { passwordHash: newHash },
      }),
      prisma.passwordResetToken.update({
        where: { id: record.id },
        data: { usedAt: new Date() },
      }),
    ]);

    await revokeAllUserSessions(record.userId);

    await createNotification({
      userId: record.userId,
      type: "PASSWORD_RESET",
      title: "Password Changed Successfully",
      message: "Your account password was reset and all previous sessions were signed out.",
    });

    await writeAuditLog({
      userId: record.userId,
      userEmail: record.user.email,
      userRole: record.user.accountType,
      action: "PASSWORD_RESET_COMPLETED",
      entityType: "User",
      entityId: record.userId,
      req,
    });

    return NextResponse.json({ message: "Password reset successful. You can now sign in." });
  } catch (err) {
    return jsonError(err, "Unable to reset password.");
  }
}
