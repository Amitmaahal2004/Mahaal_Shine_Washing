import { prisma } from "./prisma";
import { getClientIp } from "./security";
import type { AuthUser } from "./rbac";

const REDACTED_KEYS = new Set([
  "password",
  "passwordHash",
  "newPassword",
  "currentPassword",
  "confirmPassword",
  "token",
  "tokenHash",
  "resetToken",
]);

function sanitizeMetadata(meta?: Record<string, unknown>): string {
  if (!meta) return "{}";
  try {
    const clean: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(meta)) {
      if (REDACTED_KEYS.has(k)) {
        clean[k] = "[REDACTED]";
      } else {
        clean[k] = v;
      }
    }
    return JSON.stringify(clean).slice(0, 4000);
  } catch {
    return "{}";
  }
}

export async function writeAuditLog(params: {
  user?: Pick<AuthUser, "id" | "email" | "accountType" | "roles"> | null;
  userId?: string | null;
  userEmail?: string | null;
  userRole?: string;
  action: string;
  entityType: string;
  entityId?: string | null;
  metadata?: Record<string, unknown>;
  req?: Request;
}): Promise<void> {
  try {
    const roleLabel =
      params.userRole ??
      (params.user?.roles?.[0]?.name || params.user?.accountType || "SYSTEM");

    await prisma.auditLog.create({
      data: {
        userId: params.user?.id ?? params.userId ?? null,
        userEmail: params.user?.email ?? params.userEmail ?? null,
        userRole: roleLabel,
        action: params.action,
        entityType: params.entityType,
        entityId: params.entityId ?? null,
        metadata: sanitizeMetadata(params.metadata),
        ipAddress: params.req ? getClientIp(params.req) : null,
      },
    });
  } catch (err) {
    console.error("[AuditLog write failed]", err);
  }
}
