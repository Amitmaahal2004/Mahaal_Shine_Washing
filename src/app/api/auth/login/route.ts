import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  attachSessionCookie,
  createSession,
  getUserWithPermissionsById,
  verifyPassword,
} from "@/lib/auth";
import { getDashboardPath } from "@/lib/rbac";
import { loginSchema } from "@/lib/validation";
import { getCanonicalMobile, getMobileLookupVariants } from "@/lib/format";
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
  const ipRl = checkRateLimit({
    key: `login:ip:${ip}`,
    limit: 15,
    windowMs: 15 * 60 * 1000,
  });
  if (!ipRl.allowed) return rateLimitResponse(ipRl.resetAt);

  try {
    const body = await req.json();
    // Accept either `identifier` (new login) or `email` (legacy callers)
    const normalizedBody = {
      identifier: body?.identifier ?? body?.email ?? "",
      password: body?.password ?? "",
      rememberMe: Boolean(body?.rememberMe),
    };
    const parsed = loginSchema.safeParse(normalizedBody);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid login credentials." },
        { status: 400 }
      );
    }

    const rawId = parsed.data.identifier.trim();
    const isEmail = rawId.includes("@");
    const mobileVariants = isEmail ? [] : getMobileLookupVariants(rawId);
    const idKey = isEmail ? rawId.toLowerCase() : getCanonicalMobile(rawId);

    const acctRl = checkRateLimit({
      key: `login:id:${idKey}:${ip}`,
      limit: 8,
      windowMs: 15 * 60 * 1000,
    });
    if (!acctRl.allowed) return rateLimitResponse(acctRl.resetAt);

    const dbUser = isEmail
      ? await prisma.user.findUnique({ where: { email: idKey } })
      : await prisma.user.findFirst({
          where: {
            OR: [
              ...(mobileVariants.length > 0 ? [{ mobile: { in: mobileVariants } }] : []),
              { email: rawId.toLowerCase() },
            ],
          },
        });

    if (!dbUser) {
      return NextResponse.json(
        { error: "Invalid email/mobile or password." },
        { status: 401 }
      );
    }

    const ok = await verifyPassword(parsed.data.password, dbUser.passwordHash);
    if (!ok) {
      await writeAuditLog({
        userId: dbUser.id,
        userEmail: dbUser.email,
        userRole: dbUser.accountType,
        action: "LOGIN_FAILED",
        entityType: "User",
        entityId: dbUser.id,
        metadata: { reason: "Invalid password" },
        req,
      });
      return NextResponse.json(
        { error: "Invalid email/mobile or password." },
        { status: 401 }
      );
    }

    if (dbUser.isBlocked) {
      return NextResponse.json(
        {
          error: dbUser.blockReason
            ? `Account suspended: ${dbUser.blockReason}`
            : "Your account has been suspended. Please contact the studio.",
        },
        { status: 403 }
      );
    }

    if (!dbUser.isActive) {
      return NextResponse.json(
        { error: "Your account is deactivated. Please contact an administrator." },
        { status: 403 }
      );
    }

    await prisma.user.update({
      where: { id: dbUser.id },
      data: { lastLoginAt: new Date() },
    });

    const { rawToken, maxAge } = await createSession({
      userId: dbUser.id,
      rememberMe: parsed.data.rememberMe,
      req,
    });

    const fullUser = await getUserWithPermissionsById(dbUser.id);
    if (!fullUser) {
      return NextResponse.json({ error: "Unable to create session." }, { status: 500 });
    }

    const redirectPath = getDashboardPath(fullUser);

    await writeAuditLog({
      user: fullUser,
      action:
        fullUser.dashboardType === "ADMIN"
          ? "ADMIN_LOGIN"
          : fullUser.dashboardType === "STAFF"
          ? "STAFF_LOGIN"
          : "CUSTOMER_LOGIN",
      entityType: "User",
      entityId: fullUser.id,
      metadata: { rememberMe: parsed.data.rememberMe, dashboardType: fullUser.dashboardType },
      req,
    });

    const res = NextResponse.json({
      user: fullUser,
      admin: {
        id: fullUser.id,
        email: fullUser.email,
        name: fullUser.name,
        role: fullUser.roles[0]?.name ?? fullUser.accountType,
      },
      redirectPath,
    });
    attachSessionCookie(res, rawToken, maxAge);
    return res;
  } catch (err) {
    return jsonError(err, "Sign-in failed. Please try again.");
  }
}
