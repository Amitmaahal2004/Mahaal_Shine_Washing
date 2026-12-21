import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashPassword, requirePermission, revokeAllUserSessions } from "@/lib/auth";
import { updateStaffSchema } from "@/lib/validation";
import { normalizeMobile } from "@/lib/format";
import { writeAuditLog } from "@/lib/audit";
import { csrfForbiddenResponse, jsonError, verifySameOrigin } from "@/lib/security";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!verifySameOrigin(req)) return csrfForbiddenResponse();
  const { user: actor, error } = await requirePermission("staff.edit");
  if (error) return error;

  try {
    const { id } = await context.params;
    const body = await req.json();
    const parsed = updateStaffSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid staff update." },
        { status: 400 }
      );
    }

    const existing = await prisma.user.findUnique({
      where: { id },
      include: { staffProfile: true },
    });
    if (!existing) return NextResponse.json({ error: "Staff member not found." }, { status: 404 });

    const userUpdate: Record<string, unknown> = {};
    if (parsed.data.name !== undefined) userUpdate.name = parsed.data.name;
    if (parsed.data.mobile !== undefined) userUpdate.mobile = normalizeMobile(parsed.data.mobile);
    if (parsed.data.isActive !== undefined) userUpdate.isActive = parsed.data.isActive;
    if (parsed.data.isBlocked !== undefined) {
      userUpdate.isBlocked = parsed.data.isBlocked;
      userUpdate.blockReason = parsed.data.isBlocked ? (parsed.data.blockReason ?? null) : null;
    }
    if (parsed.data.resetPassword) {
      userUpdate.passwordHash = await hashPassword(parsed.data.resetPassword);
    }

    await prisma.$transaction(async (tx) => {
      if (Object.keys(userUpdate).length > 0) {
        await tx.user.update({ where: { id }, data: userUpdate });
      }

      const profileData: Record<string, unknown> = {};
      if (parsed.data.title !== undefined) profileData.title = parsed.data.title;
      if (parsed.data.department !== undefined) profileData.department = parsed.data.department;
      if (parsed.data.salary !== undefined) profileData.salary = parsed.data.salary;
      if (parsed.data.bio !== undefined) profileData.bio = parsed.data.bio;
      if (parsed.data.isAvailable !== undefined) profileData.isAvailable = parsed.data.isAvailable;
      if (parsed.data.mobile !== undefined) profileData.phone = normalizeMobile(parsed.data.mobile);

      if (Object.keys(profileData).length > 0) {
        if (existing.staffProfile) {
          await tx.staffProfile.update({ where: { userId: id }, data: profileData });
        } else {
          const count = await tx.staffProfile.count();
          await tx.staffProfile.create({
            data: {
              userId: id,
              employeeCode: `MS-STF-${String(count + 1).padStart(3, "0")}`,
              ...profileData,
            },
          });
        }
      }

      if (parsed.data.roleIds) {
        const roles = await tx.role.findMany({ where: { id: { in: parsed.data.roleIds } } });
        await tx.userRole.deleteMany({ where: { userId: id } });
        if (roles.length > 0) {
          await tx.userRole.createMany({
            data: roles.map((r) => ({ userId: id, roleId: r.id })),
          });
          // Sync accountType safely while protecting existing super-admin
          if (existing.accountType !== "ADMIN" || !roles.some((r) => r.slug === "super-admin")) {
            const nextType = roles.some((r) => r.dashboardType === "ADMIN") ? "ADMIN" : "STAFF";
            if (id !== actor.id) {
              await tx.user.update({ where: { id }, data: { accountType: nextType } });
            }
          }
        }
      }

      if (parsed.data.permissionOverrides) {
        await tx.userPermission.deleteMany({ where: { userId: id } });
        if (parsed.data.permissionOverrides.length > 0) {
          const perms = await tx.permission.findMany({
            where: { key: { in: parsed.data.permissionOverrides.map((o) => o.permissionKey) } },
          });
          const permIdMap = new Map(perms.map((p) => [p.key, p.id]));
          const ovData = parsed.data.permissionOverrides
            .map((ov) => {
              const permissionId = permIdMap.get(ov.permissionKey);
              return permissionId ? { userId: id, permissionId, effect: ov.effect } : null;
            })
            .filter((x): x is { userId: string; permissionId: string; effect: "ALLOW" | "DENY" } => Boolean(x));
          if (ovData.length > 0) {
            await tx.userPermission.createMany({ data: ovData });
          }
        }
      }
    });

    if (parsed.data.isActive === false || parsed.data.isBlocked === true || parsed.data.resetPassword) {
      await revokeAllUserSessions(id);
    }

    await writeAuditLog({
      user: actor,
      action: parsed.data.resetPassword
        ? "STAFF_PASSWORD_RESET"
        : parsed.data.permissionOverrides || parsed.data.roleIds
        ? "PERMISSION_CHANGED"
        : "STAFF_UPDATED",
      entityType: "User",
      entityId: id,
      metadata: {
        email: existing.email,
        isActive: parsed.data.isActive,
        roleCount: parsed.data.roleIds?.length,
      },
      req,
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    return jsonError(err, "Failed to update staff account.");
  }
}

export async function DELETE(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!verifySameOrigin(req)) return csrfForbiddenResponse();
  const { user: actor, error } = await requirePermission("staff.delete");
  if (error) return error;

  try {
    const { id } = await context.params;
    if (id === actor.id) {
      return NextResponse.json({ error: "You cannot delete your own account." }, { status: 400 });
    }
    const deleted = await prisma.user.delete({ where: { id } });
    await writeAuditLog({
      user: actor,
      action: "STAFF_DELETED",
      entityType: "User",
      entityId: id,
      metadata: { email: deleted.email, name: deleted.name },
      req,
    });
    return NextResponse.json({ ok: true });
  } catch (err) {
    return jsonError(err, "Failed to delete staff account.");
  }
}
