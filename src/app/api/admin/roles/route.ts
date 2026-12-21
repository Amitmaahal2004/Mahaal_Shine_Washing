import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/auth";
import { roleSchema, slugify } from "@/lib/validation";
import { writeAuditLog } from "@/lib/audit";
import { csrfForbiddenResponse, jsonError, verifySameOrigin } from "@/lib/security";

export async function GET() {
  const { error } = await requirePermission("staff.manage");
  if (error) return error;

  try {
    const [roles, permissions] = await Promise.all([
      prisma.role.findMany({
        orderBy: [{ isSystem: "desc" }, { name: "asc" }],
        include: {
          rolePermissions: { include: { permission: { select: { key: true } } } },
          _count: { select: { userRoles: true } },
        },
      }),
      prisma.permission.findMany({
        orderBy: [{ module: "asc" }, { action: "asc" }],
      }),
    ]);

    return NextResponse.json({
      roles: roles.map((r) => ({
        id: r.id,
        slug: r.slug,
        name: r.name,
        description: r.description,
        dashboardType: r.dashboardType,
        isSystem: r.isSystem,
        userCount: r._count.userRoles,
        permissionKeys: r.rolePermissions.map((rp) => rp.permission.key),
      })),
      permissions,
    });
  } catch (err) {
    return jsonError(err, "Failed to load roles and permissions.");
  }
}

export async function POST(req: Request) {
  if (!verifySameOrigin(req)) return csrfForbiddenResponse();
  const { user, error } = await requirePermission("staff.manage");
  if (error) return error;

  try {
    const body = await req.json();
    const parsed = roleSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid role details." },
        { status: 400 }
      );
    }

    const slug = slugify(parsed.data.name);
    if (!slug) {
      return NextResponse.json({ error: "Invalid role name." }, { status: 400 });
    }

    const role = await prisma.$transaction(async (tx) => {
      const created = await tx.role.create({
        data: {
          slug,
          name: parsed.data.name,
          description: parsed.data.description,
          dashboardType: parsed.data.dashboardType,
          isSystem: false,
        },
      });
      if (parsed.data.permissionKeys.length > 0) {
        const perms = await tx.permission.findMany({
          where: { key: { in: parsed.data.permissionKeys } },
        });
        await tx.rolePermission.createMany({
          data: perms.map((p) => ({ roleId: created.id, permissionId: p.id })),
        });
      }
      return created;
    });

    await writeAuditLog({
      user,
      action: "ROLE_CREATED",
      entityType: "Role",
      entityId: role.id,
      metadata: { name: role.name, permissions: parsed.data.permissionKeys.length },
      req,
    });

    return NextResponse.json({ role }, { status: 201 });
  } catch (err) {
    return jsonError(err, "Failed to create custom role.");
  }
}
