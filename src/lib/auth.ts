import bcrypt from "bcryptjs";
import crypto from "crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { prisma } from "./prisma";
import { getClientIp } from "./security";
import {
  computeEffectivePermissions,
  getDashboardPath,
  hasAnyPermission,
  hasPermission,
  type AuthUser,
} from "./rbac";

export const SESSION_COOKIE_NAME = "ms_session";
const SHORT_SESSION_SECONDS = 60 * 60 * 12; // 12 hours
const REMEMBER_SESSION_SECONDS = 60 * 60 * 24 * 30; // 30 days

// Legacy type kept for minimal churn in existing code
export interface AdminSessionPayload {
  sub: string;
  email: string;
  name: string;
  role: string;
}

export async function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, 12);
}

export async function verifyPassword(plain: string, hash: string): Promise<boolean> {
  return bcrypt.compare(plain, hash);
}

export function hashOpaqueToken(rawToken: string): string {
  return crypto.createHash("sha256").update(rawToken).digest("hex");
}

export function generateOpaqueToken(bytes = 32): string {
  return crypto.randomBytes(bytes).toString("base64url");
}

export async function createSession(params: {
  userId: string;
  rememberMe?: boolean;
  req?: Request;
}): Promise<{ rawToken: string; expiresAt: Date; maxAge: number }> {
  const rawToken = generateOpaqueToken(32);
  const tokenHash = hashOpaqueToken(rawToken);
  const maxAge = params.rememberMe ? REMEMBER_SESSION_SECONDS : SHORT_SESSION_SECONDS;
  const expiresAt = new Date(Date.now() + maxAge * 1000);

  await prisma.session.create({
    data: {
      tokenHash,
      userId: params.userId,
      rememberMe: Boolean(params.rememberMe),
      expiresAt,
      userAgent: params.req?.headers.get("user-agent")?.slice(0, 300) ?? null,
      ipAddress: params.req ? getClientIp(params.req) : null,
    },
  });

  return { rawToken, expiresAt, maxAge };
}

export function attachSessionCookie(
  res: NextResponse,
  rawToken: string,
  maxAge = SHORT_SESSION_SECONDS
): void {
  res.cookies.set(SESSION_COOKIE_NAME, rawToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge,
  });
}

export function clearSessionCookie(res: NextResponse): void {
  res.cookies.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}

export async function revokeCurrentSession(): Promise<void> {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!rawToken) return;
  const tokenHash = hashOpaqueToken(rawToken);
  await prisma.session
    .updateMany({
      where: { tokenHash, revokedAt: null },
      data: { revokedAt: new Date() },
    })
    .catch(() => {});
}

export async function revokeAllUserSessions(userId: string): Promise<void> {
  await prisma.session
    .updateMany({
      where: { userId, revokedAt: null },
      data: { revokedAt: new Date() },
    })
    .catch(() => {});
}

async function buildAuthUserById(userId: string): Promise<AuthUser | null> {
  const dbUser = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      userRoles: {
        include: {
          role: {
            include: {
              rolePermissions: {
                include: {
                  permission: { select: { key: true } },
                },
              },
            },
          },
        },
      },
      userPermissions: {
        include: {
          permission: { select: { key: true } },
        },
      },
    },
  });

  if (!dbUser || !dbUser.isActive || dbUser.isBlocked) return null;

  const roles = dbUser.userRoles.map((ur) => ({
    id: ur.role.id,
    slug: ur.role.slug,
    name: ur.role.name,
    dashboardType: ur.role.dashboardType,
  }));

  const isSuperAdmin = roles.some((r) => r.slug === "super-admin");

  const rolePermissionKeys = dbUser.userRoles.flatMap((ur) =>
    ur.role.rolePermissions.map((rp) => rp.permission.key)
  );
  const userOverrides = dbUser.userPermissions.map((up) => ({
    key: up.permission.key,
    effect: up.effect,
  }));

  const permissions = computeEffectivePermissions({
    isSuperAdmin,
    rolePermissionKeys,
    userOverrides,
  });

  let dashboardType: "ADMIN" | "STAFF" | "CUSTOMER" = "CUSTOMER";
  if (
    isSuperAdmin ||
    dbUser.accountType === "ADMIN" ||
    roles.some((r) => r.dashboardType === "ADMIN")
  ) {
    dashboardType = "ADMIN";
  } else if (
    dbUser.accountType === "STAFF" ||
    roles.some((r) => r.dashboardType === "STAFF")
  ) {
    dashboardType = "STAFF";
  }

  return {
    id: dbUser.id,
    email: dbUser.email,
    mobile: dbUser.mobile,
    name: dbUser.name,
    accountType: (dbUser.accountType as AuthUser["accountType"]) || "CUSTOMER",
    avatarUrl: dbUser.avatarUrl,
    isActive: dbUser.isActive,
    isBlocked: dbUser.isBlocked,
    emailVerified: dbUser.emailVerified,
    roles,
    permissions,
    isSuperAdmin,
    dashboardType,
  };
}

export async function getCurrentUser(): Promise<AuthUser | null> {
  try {
    const cookieStore = await cookies();
    const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (!rawToken) return null;

    const tokenHash = hashOpaqueToken(rawToken);
    const session = await prisma.session.findUnique({
      where: { tokenHash },
      select: { id: true, userId: true, expiresAt: true, revokedAt: true },
    });

    if (!session || session.revokedAt || session.expiresAt <= new Date()) {
      return null;
    }

    return buildAuthUserById(session.userId);
  } catch {
    return null;
  }
}

export async function getUserWithPermissionsById(userId: string): Promise<AuthUser | null> {
  return buildAuthUserById(userId);
}

export async function requireAuth(): Promise<
  { user: AuthUser; error?: never } | { user?: never; error: NextResponse }
> {
  const user = await getCurrentUser();
  if (!user) {
    return {
      error: NextResponse.json(
        { error: "Unauthorized. Please sign in to continue." },
        { status: 401 }
      ),
    };
  }
  return { user };
}

export async function requirePermission(permissionKey: string): Promise<
  { user: AuthUser; error?: never } | { user?: never; error: NextResponse }
> {
  const { user, error } = await requireAuth();
  if (error) return { error };
  if (!hasPermission(user, permissionKey)) {
    return {
      error: NextResponse.json(
        { error: `Forbidden. Missing required permission: ${permissionKey}` },
        { status: 403 }
      ),
    };
  }
  return { user };
}

export async function requireAnyPermission(keys: string[]): Promise<
  { user: AuthUser; error?: never } | { user?: never; error: NextResponse }
> {
  const { user, error } = await requireAuth();
  if (error) return { error };
  if (!hasAnyPermission(user, keys)) {
    return {
      error: NextResponse.json(
        { error: "Forbidden. You do not have permission to perform this action." },
        { status: 403 }
      ),
    };
  }
  return { user };
}

export async function requireDashboardRole(
  allowed: Array<"ADMIN" | "STAFF" | "CUSTOMER">
): Promise<{ user: AuthUser; error?: never } | { user?: never; error: NextResponse }> {
  const { user, error } = await requireAuth();
  if (error) return { error };
  if (user.isSuperAdmin || allowed.includes(user.dashboardType)) {
    return { user };
  }
  return {
    error: NextResponse.json(
      { error: "Forbidden. You do not have access to this portal." },
      { status: 403 }
    ),
  };
}

// Backward-compatible wrappers for existing callers
export async function getAdminSession(): Promise<AdminSessionPayload | null> {
  const user = await getCurrentUser();
  if (!user || user.dashboardType !== "ADMIN") return null;
  return {
    sub: user.id,
    email: user.email,
    name: user.name,
    role: user.roles[0]?.name ?? "ADMIN",
  };
}

export async function requireAdmin(): Promise<
  { session: AdminSessionPayload; user: AuthUser; error?: never } | { session?: never; user?: never; error: NextResponse }
> {
  const { user, error } = await requireDashboardRole(["ADMIN"]);
  if (error) return { error };
  return {
    user,
    session: {
      sub: user.id,
      email: user.email,
      name: user.name,
      role: user.roles[0]?.name ?? "ADMIN",
    },
  };
}

export { getDashboardPath };
