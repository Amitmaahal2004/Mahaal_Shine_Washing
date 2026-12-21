import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashPassword, requirePermission } from "@/lib/auth";
import { createStaffSchema } from "@/lib/validation";
import { normalizeMobile } from "@/lib/format";
import { writeAuditLog } from "@/lib/audit";
import { createNotification } from "@/lib/notifications";
import { csrfForbiddenResponse, jsonError, verifySameOrigin } from "@/lib/security";

export async function GET() {
  const { error } = await requirePermission("staff.view");
  if (error) return error;

  try {
    const users = await prisma.user.findMany({
      where: { accountType: { in: ["STAFF", "ADMIN"] } },
      orderBy: { createdAt: "asc" },
      include: {
        staffProfile: true,
        userRoles: { include: { role: { select: { id: true, slug: true, name: true, dashboardType: true } } } },
        userPermissions: { include: { permission: { select: { key: true } } } },
        staffAssignments: {
          where: { status: { not: "REMOVED" } },
          select: { id: true, status: true },
        },
      },
    });

    const staff = users.map((u) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      mobile: u.mobile,
      accountType: u.accountType,
      isActive: u.isActive,
      isBlocked: u.isBlocked,
      lastLoginAt: u.lastLoginAt,
      profile: u.staffProfile,
      roles: u.userRoles.map((ur) => ur.role),
      permissionOverrides: u.userPermissions.map((up) => ({
        permissionKey: up.permission.key,
        effect: up.effect,
      })),
      stats: {
        assignedJobs: u.staffAssignments.length,
        inProgressJobs: u.staffAssignments.filter((a) => a.status === "IN_PROGRESS").length,
        completedJobs: u.staffAssignments.filter((a) => a.status === "COMPLETED").length,
      },
      createdAt: u.createdAt,
    }));

    return NextResponse.json({ staff });
  } catch (err) {
    return jsonError(err, "Failed to load staff.");
  }
}

export async function POST(req: Request) {
  if (!verifySameOrigin(req)) return csrfForbiddenResponse();
  const { user: actor, error } = await requirePermission("staff.create");
  if (error) return error;

  try {
    const body = await req.json();
    const parsed = createStaffSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid staff account details." },
        { status: 400 }
      );
    }

    const email = parsed.data.email.toLowerCase();
    const mobile = normalizeMobile(parsed.data.mobile);

    const existing = await prisma.user.findFirst({
      where: { OR: [{ email }, { mobile }] },
      select: { id: true },
    });
    if (existing) {
      return NextResponse.json(
        { error: "A user with this email or mobile number already exists." },
        { status: 409 }
      );
    }

    const roles = await prisma.role.findMany({ where: { id: { in: parsed.data.roleIds } } });
    if (roles.length === 0) {
      return NextResponse.json({ error: "Select at least one valid role." }, { status: 400 });
    }

    const accountType =
      parsed.data.dashboardType ??
      (roles.some((r) => r.dashboardType === "ADMIN" || r.slug === "super-admin")
        ? "ADMIN"
        : "STAFF");

    const passwordHash = await hashPassword(parsed.data.password);
    const staffCount = await prisma.staffProfile.count();
    const employeeCode = `MS-STF-${String(staffCount + 1).padStart(3, "0")}`;

    const created = await prisma.$transaction(async (tx) => {
      const u = await tx.user.create({
        data: {
          name: parsed.data.name,
          email,
          mobile,
          passwordHash,
          accountType,
          isActive: parsed.data.isActive,
          emailVerified: true,
        },
      });

      await tx.staffProfile.create({
        data: {
          userId: u.id,
          employeeCode,
          title: parsed.data.title,
          department: parsed.data.department,
          phone: mobile,
          salary: parsed.data.salary ?? null,
        },
      });

      await tx.userRole.createMany({
        data: roles.map((r) => ({ userId: u.id, roleId: r.id })),
      });

      if (parsed.data.permissionOverrides.length > 0) {
        const perms = await tx.permission.findMany({
          where: { key: { in: parsed.data.permissionOverrides.map((o) => o.permissionKey) } },
        });
        const permIdMap = new Map(perms.map((p) => [p.key, p.id]));
        const ovData = parsed.data.permissionOverrides
          .map((ov) => {
            const permissionId = permIdMap.get(ov.permissionKey);
            return permissionId ? { userId: u.id, permissionId, effect: ov.effect } : null;
          })
          .filter((x): x is { userId: string; permissionId: string; effect: "ALLOW" | "DENY" } => Boolean(x));
        if (ovData.length > 0) {
          await tx.userPermission.createMany({ data: ovData });
        }
      }

      return u;
    });

    await createNotification({
      userId: created.id,
      type: "ANNOUNCEMENT",
      title: "Staff Account Created",
      message: `Welcome ${created.name}! Your Mahaal Syndicate staff workspace is now active.`,
    });

    await writeAuditLog({
      user: actor,
      action: "STAFF_CREATED",
      entityType: "User",
      entityId: created.id,
      metadata: {
        name: created.name,
        email: created.email,
        roles: roles.map((r) => r.slug),
        employeeCode,
      },
      req,
    });

    return NextResponse.json({ id: created.id, employeeCode }, { status: 201 });
  } catch (err) {
    return jsonError(err, "Failed to create staff account.");
  }
}
