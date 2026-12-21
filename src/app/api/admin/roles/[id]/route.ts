import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/auth";
import { roleSchema } from "@/lib/validation";
import { writeAuditLog } from "@/lib/audit";
import { csrfForbiddenResponse, jsonError, verifySameOrigin } from "@/lib/security";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!verifySameOrigin(req)) return csrfForbiddenResponse();
  const { user, error } = await requirePermission("staff.manage");
  if (error) return error;

  try {
    const { id } = await context.params;
    const body = await req.json();
    const parsed = roleSchema.partial().safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid role update." },
        { status: 400 }
      );
    }

    const existing = await prisma.role.findUnique({ where: { id } });
    if (!existing) return NextResponse.json({ error: "Role not found." }, { status: 404 });

    if (existing.slug === "super-admin") {
      return NextResponse.json(
        { error: "Super Admin permissions cannot be restricted." },
        { status: 400 }
      );
    }

    await prisma.$transaction(async (tx) => {
      await tx.role.update({
        where: { id },
        data: {
          ...(parsed.data.name && !existing.isSystem ? { name: parsed.data.name } : {}),
          ...(parsed.data.description !== undefined ? { description: parsed.data.description } : {}),
          ...(parsed.data.dashboardType && !existing.isSystem
            ? { dashboardType: parsed.data.dashboardType }
            : {}),
        },
      });

      if (parsed.data.permissionKeys) {
        const perms = await tx.permission.findMany({
          where: { key: { in: parsed.data.permissionKeys } },
        });
        await tx.rolePermission.deleteMany({ where: { roleId: id } });
        if (perms.length > 0) {
          await tx.rolePermission.createMany({
            data: perms.map((p) => ({ roleId: id, permissionId: p.id })),
          });
        }
      }
    });

    await writeAuditLog({
      user,
      action: "PERMISSION_CHANGED",
      entityType: "Role",
      entityId: id,
      metadata: {
        roleSlug: existing.slug,
        permissionCount: parsed.data.permissionKeys?.length,
      },
      req,
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    return jsonError(err, "Failed to update role permissions.");
  }
}

export async function DELETE(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!verifySameOrigin(req)) return csrfForbiddenResponse();
  const { user, error } = await requirePermission("staff.manage");
  if (error) return error;

  try {
    const { id } = await context.params;
    const existing = await prisma.role.findUnique({ where: { id } });
    if (!existing) return NextResponse.json({ error: "Role not found." }, { status: 404 });
    if (existing.isSystem) {
      return NextResponse.json(
        { error: "Built-in system roles cannot be deleted." },
        { status: 400 }
      );
    }

    await prisma.role.delete({ where: { id } });
    await writeAuditLog({
      user,
      action: "ROLE_DELETED",
      entityType: "Role",
      entityId: id,
      metadata: { roleSlug: existing.slug },
      req,
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    return jsonError(err, "Failed to delete custom role.");
  }
}
