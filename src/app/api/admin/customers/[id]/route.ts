import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requirePermission, revokeAllUserSessions } from "@/lib/auth";
import { hasPermission } from "@/lib/rbac";
import { updateCustomerSchema } from "@/lib/validation";
import { normalizeMobile } from "@/lib/format";
import { writeAuditLog } from "@/lib/audit";
import { csrfForbiddenResponse, jsonError, verifySameOrigin } from "@/lib/security";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { user, error } = await requirePermission("customers.view");
  if (error) return error;

  try {
    const { id } = await context.params;
    const canViewFinancials = hasPermission(user, "financial_data.view");
    const customer = await prisma.customer.findUnique({
      where: { id },
      include: {
        bookings: {
          orderBy: { bookingDate: "desc" },
          include: {
            invoice: { select: { id: true, invoiceNumber: true, totalAmount: true, status: true } },
          },
        },
        invoices: { orderBy: { issuedAt: "desc" }, include: { payments: true } },
      },
    });
    if (!customer) return NextResponse.json({ error: "Customer not found." }, { status: 404 });

    return NextResponse.json({
      customer: {
        ...customer,
        invoices: canViewFinancials ? customer.invoices : [],
      },
      canViewFinancials,
    });
  } catch (err) {
    return jsonError(err, "Failed to load customer.");
  }
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!verifySameOrigin(req)) return csrfForbiddenResponse();
  const { user, error } = await requirePermission("customers.edit");
  if (error) return error;

  try {
    const { id } = await context.params;
    const body = await req.json();
    const parsed = updateCustomerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid customer update." },
        { status: 400 }
      );
    }

    const existing = await prisma.customer.findUnique({ where: { id } });
    if (!existing) return NextResponse.json({ error: "Customer not found." }, { status: 404 });

    const data: Record<string, unknown> = { ...parsed.data };
    if (parsed.data.mobile !== undefined) data.mobile = normalizeMobile(parsed.data.mobile);
    if (parsed.data.email === "") data.email = null;

    const updated = await prisma.customer.update({ where: { id }, data });

    // Mirror block status onto linked User account and revoke active sessions
    if (existing.userId && parsed.data.isBlocked !== undefined) {
      await prisma.user.update({
        where: { id: existing.userId },
        data: {
          isBlocked: parsed.data.isBlocked,
          blockReason: parsed.data.isBlocked ? (parsed.data.blockReason ?? "Suspended by studio admin") : null,
        },
      });
      if (parsed.data.isBlocked) {
        await revokeAllUserSessions(existing.userId);
      }
    }

    await writeAuditLog({
      user,
      action:
        parsed.data.isBlocked !== undefined
          ? parsed.data.isBlocked
            ? "CUSTOMER_BLOCKED"
            : "CUSTOMER_UNBLOCKED"
          : "CUSTOMER_UPDATED",
      entityType: "Customer",
      entityId: id,
      metadata: { name: updated.name, isBlocked: updated.isBlocked },
      req,
    });

    return NextResponse.json({ customer: updated });
  } catch (err) {
    return jsonError(err, "Failed to update customer.");
  }
}
