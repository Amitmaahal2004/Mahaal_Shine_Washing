import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  attachSessionCookie,
  createSession,
  hashPassword,
  requireAuth,
  revokeAllUserSessions,
  verifyPassword,
} from "@/lib/auth";
import { changePasswordSchema } from "@/lib/validation";
import { writeAuditLog } from "@/lib/audit";
import { createNotification } from "@/lib/notifications";
import { csrfForbiddenResponse, jsonError, verifySameOrigin } from "@/lib/security";

export async function POST(req: Request) {
  if (!verifySameOrigin(req)) return csrfForbiddenResponse();
  const { user, error } = await requireAuth();
  if (error) return error;

  try {
    const body = await req.json();
    const parsed = changePasswordSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid password details." },
        { status: 400 }
      );
    }

    const dbUser = await prisma.user.findUnique({ where: { id: user.id } });
    if (!dbUser) {
      return NextResponse.json({ error: "Account not found." }, { status: 404 });
    }

    const ok = await verifyPassword(parsed.data.currentPassword, dbUser.passwordHash);
    if (!ok) {
      return NextResponse.json(
        { error: "Current password is incorrect." },
        { status: 400 }
      );
    }

    const newHash = await hashPassword(parsed.data.newPassword);
    await prisma.user.update({
      where: { id: user.id },
      data: { passwordHash: newHash },
    });

    await revokeAllUserSessions(user.id);
    const { rawToken, maxAge } = await createSession({ userId: user.id, req });

    await createNotification({
      userId: user.id,
      type: "PASSWORD_RESET",
      title: "Password Updated",
      message: "Your password was changed successfully. All other devices have been signed out.",
    });

    await writeAuditLog({
      user,
      action: "PASSWORD_CHANGED",
      entityType: "User",
      entityId: user.id,
      req,
    });

    const res = NextResponse.json({ ok: true, message: "Password updated successfully." });
    attachSessionCookie(res, rawToken, maxAge);
    return res;
  } catch (err) {
    return jsonError(err, "Unable to change password.");
  }
}
