import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/auth";
import { hasPermission } from "@/lib/rbac";
import { createCustomerSchema } from "@/lib/validation";
import { getCanonicalMobile, getMobileLookupVariants } from "@/lib/format";
import { writeAuditLog } from "@/lib/audit";
import { csrfForbiddenResponse, jsonError, verifySameOrigin } from "@/lib/security";

export async function GET(req: NextRequest) {
  const { user, error } = await requirePermission("customers.view");
  if (error) return error;

  try {
    const canViewFinancials = hasPermission(user, "financial_data.view");
    const search = (req.nextUrl.searchParams.get("search") ?? "").trim();
    const status = (req.nextUrl.searchParams.get("status") ?? "ALL").trim();

    const where: Record<string, unknown> = {};
    if (status === "BLOCKED") where.isBlocked = true;
    else if (status === "ACTIVE") where.isBlocked = false;

    if (search) {
      where.OR = [
        { name: { contains: search } },
        { mobile: { contains: search } },
        { email: { contains: search } },
      ];
    }

    const customers = await prisma.customer.findMany({
      where,
      orderBy: { createdAt: "desc" },
      include: {
        bookings: {
          select: {
            id: true,
            status: true,
            servicePrice: true,
            bookingDate: true,
            invoice: {
              select: {
                payments: { where: { status: "COMPLETED" }, select: { amount: true } },
              },
            },
          },
          orderBy: { bookingDate: "desc" },
        },
        user: { select: { id: true, emailVerified: true, isBlocked: true, lastLoginAt: true } },
      },
    });

    const payload = customers.map((c) => {
      const totalSpent = c.bookings.reduce((sum, b) => {
        if (b.status === "CANCELLED") return sum;
        const paid = b.invoice?.payments.reduce((pSum, p) => pSum + p.amount, 0) ?? 0;
        return sum + paid;
      }, 0);
      return {
        id: c.id,
        userId: c.userId,
        name: c.name,
        mobile: c.mobile,
        email: c.email,
        address: c.address,
        vehicleNotes: c.vehicleNotes,
        notes: c.notes,
        isBlocked: c.isBlocked,
        blockReason: c.blockReason,
        hasAccount: Boolean(c.userId),
        lastLoginAt: c.user?.lastLoginAt ?? null,
        totalBookings: c.bookings.length,
        completedBookings: c.bookings.filter((b) => b.status === "COMPLETED").length,
        lastBookingDate: c.bookings[0]?.bookingDate ?? null,
        totalSpent: canViewFinancials ? totalSpent : null,
        createdAt: c.createdAt,
      };
    });

    return NextResponse.json({ customers: payload, canViewFinancials });
  } catch (err) {
    return jsonError(err, "Failed to load customers.");
  }
}

export async function POST(req: Request) {
  if (!verifySameOrigin(req)) return csrfForbiddenResponse();
  const { user, error } = await requirePermission("customers.create");
  if (error) return error;

  try {
    const body = await req.json();
    const parsed = createCustomerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid customer data." },
        { status: 400 }
      );
    }

    const mobile = getCanonicalMobile(parsed.data.mobile);
    const mobileVariants = getMobileLookupVariants(parsed.data.mobile);
    const dup = await prisma.customer.findFirst({
      where: { mobile: { in: mobileVariants } },
      select: { id: true },
    });
    if (dup) {
      return NextResponse.json(
        { error: "A customer with this mobile number already exists." },
        { status: 409 }
      );
    }
    const customer = await prisma.customer.create({
      data: {
        name: parsed.data.name,
        mobile,
        email: parsed.data.email || null,
        address: parsed.data.address || null,
        vehicleNotes: parsed.data.vehicleNotes || null,
        notes: parsed.data.notes || null,
      },
    });

    await writeAuditLog({
      user,
      action: "CUSTOMER_CREATED",
      entityType: "Customer",
      entityId: customer.id,
      metadata: { name: customer.name, mobile },
      req,
    });

    return NextResponse.json({ customer }, { status: 201 });
  } catch (err) {
    return jsonError(err, "Failed to create customer.");
  }
}
