import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { ALL_PERMISSIONS, DEFAULT_ROLE_TEMPLATES } from "../src/lib/rbac";
import {
  DEFAULT_ABOUT_HIGHLIGHTS,
  DEFAULT_ABOUT_STATS,
  DEFAULT_NAV_LINKS,
  DEFAULT_SECTIONS,
  DEFAULT_WHY_CHOOSE,
} from "../src/lib/cms";

export async function seedRbacAndExtensions(prisma: PrismaClient) {
  console.log("Seeding RBAC permissions, roles, staff, CMS sections, pricing & billing...");

  // 1. Permissions (12 modules x 6 actions = 72)
  const permissionMap = new Map<string, string>();
  for (const def of ALL_PERMISSIONS) {
    const row = await prisma.permission.upsert({
      where: { key: def.key },
      update: { module: def.module, action: def.action, description: def.description },
      create: {
        key: def.key,
        module: def.module,
        action: def.action,
        description: def.description,
      },
    });
    permissionMap.set(row.key, row.id);
  }

  // 2. Built-in Roles & RolePermissions
  const roleMap = new Map<string, string>();
  for (const tpl of DEFAULT_ROLE_TEMPLATES) {
    const role = await prisma.role.upsert({
      where: { slug: tpl.slug },
      update: {
        name: tpl.name,
        description: tpl.description,
        dashboardType: tpl.dashboardType,
        isSystem: tpl.isSystem,
      },
      create: {
        slug: tpl.slug,
        name: tpl.name,
        description: tpl.description,
        dashboardType: tpl.dashboardType,
        isSystem: tpl.isSystem,
      },
    });
    roleMap.set(role.slug, role.id);

    // Sync system role default permissions only if role currently has none (preserves admin customizations!)
    const existingCount = await prisma.rolePermission.count({ where: { roleId: role.id } });
    if (existingCount === 0 && tpl.permissions.length > 0) {
      const data = tpl.permissions
        .map((key) => permissionMap.get(key))
        .filter((pid): pid is string => Boolean(pid))
        .map((permissionId) => ({ roleId: role.id, permissionId }));
      if (data.length > 0) {
        await prisma.rolePermission.createMany({ data });
      }
    }
  }

  // 3. Migrate legacy AdminUser(s) into unified User table as Super Admin
  const superAdminRoleId = roleMap.get("super-admin");
  const legacyAdmins = await prisma.adminUser.findMany();
  for (const adm of legacyAdmins) {
    const email = adm.email.toLowerCase();
    const user = await prisma.user.upsert({
      where: { email },
      update: {},
      create: {
        email,
        name: adm.name,
        passwordHash: adm.passwordHash,
        accountType: "ADMIN",
        isActive: true,
        emailVerified: true,
      },
    });
    if (superAdminRoleId) {
      await prisma.userRole.upsert({
        where: { userId_roleId: { userId: user.id, roleId: superAdminRoleId } },
        update: {},
        create: { userId: user.id, roleId: superAdminRoleId },
      });
    }
  }

  // Also ensure env ADMIN_EMAIL exists in User table even if AdminUser was empty
  const envAdminEmail = (process.env.ADMIN_EMAIL || "admin@maahalsyndicate.com").toLowerCase();
  const existingEnvAdmin = await prisma.user.findUnique({ where: { email: envAdminEmail } });
  if (!existingEnvAdmin) {
    const hash = await bcrypt.hash(process.env.ADMIN_PASSWORD || "Maahal@2026!", 12);
    const createdAdmin = await prisma.user.create({
      data: {
        email: envAdminEmail,
        name: process.env.ADMIN_NAME || "Arjun Maahal",
        passwordHash: hash,
        accountType: "ADMIN",
        isActive: true,
        emailVerified: true,
      },
    });
    if (superAdminRoleId) {
      await prisma.userRole.create({
        data: { userId: createdAdmin.id, roleId: superAdminRoleId },
      });
    }
  }

  // 4. Sample Staff Accounts (only created if email does not exist yet)
  const staffDemoAccounts = [
    {
      email: "manager@maahalsyndicate.com",
      mobile: "9820000101",
      name: "Vikram Negi",
      title: "Studio Operations Manager",
      department: "Management",
      employeeCode: "MS-STF-001",
      roleSlug: "manager",
      accountType: "ADMIN",
      salary: 65000,
    },
    {
      email: "reception@maahalsyndicate.com",
      mobile: "9820000102",
      name: "Priya Rawat",
      title: "Front Desk Receptionist",
      department: "Guest Relations",
      employeeCode: "MS-STF-002",
      roleSlug: "receptionist",
      accountType: "ADMIN",
      salary: 32000,
    },
    {
      email: "senior@maahalsyndicate.com",
      mobile: "9820000103",
      name: "Rohit Bisht",
      title: "Senior Ceramic Detailer",
      department: "Detailing Bay",
      employeeCode: "MS-STF-003",
      roleSlug: "senior-staff",
      accountType: "STAFF",
      salary: 42000,
    },
    {
      email: "washer@maahalsyndicate.com",
      mobile: "9820000104",
      name: "Deepak Thakur",
      title: "Foam & Wash Specialist",
      department: "Wash Bay",
      employeeCode: "MS-STF-004",
      roleSlug: "car-washer",
      accountType: "STAFF",
      salary: 24000,
    },
    {
      email: "accounts@maahalsyndicate.com",
      mobile: "9820000105",
      name: "Ananya Joshi",
      title: "Studio Accountant",
      department: "Finance",
      employeeCode: "MS-STF-005",
      roleSlug: "accountant",
      accountType: "ADMIN",
      salary: 48000,
    },
  ];

  const defaultStaffPasswordHash = await bcrypt.hash("Staff@2026!", 12);
  let primaryWasherId: string | null = null;
  let seniorStaffId: string | null = null;

  for (const s of staffDemoAccounts) {
    let user = await prisma.user.findUnique({ where: { email: s.email } });
    if (!user) {
      user = await prisma.user.create({
        data: {
          email: s.email,
          mobile: s.mobile,
          name: s.name,
          passwordHash: defaultStaffPasswordHash,
          accountType: s.accountType,
          isActive: true,
          emailVerified: true,
        },
      });
    }
    const roleId = roleMap.get(s.roleSlug);
    if (roleId) {
      await prisma.userRole.upsert({
        where: { userId_roleId: { userId: user.id, roleId } },
        update: {},
        create: { userId: user.id, roleId },
      });
    }
    await prisma.staffProfile.upsert({
      where: { userId: user.id },
      update: {},
      create: {
        userId: user.id,
        employeeCode: s.employeeCode,
        title: s.title,
        department: s.department,
        phone: s.mobile,
        salary: s.salary,
        isAvailable: true,
      },
    });
    if (s.roleSlug === "car-washer") primaryWasherId = user.id;
    if (s.roleSlug === "senior-staff") seniorStaffId = user.id;
  }

  // 5. Sample Customer Account linked to an existing seeded customer (Varun Menon)
  const customerRoleId = roleMap.get("customer");
  const sampleCustEmail = "customer@maahalsyndicate.com";
  let custUser = await prisma.user.findUnique({ where: { email: sampleCustEmail } });
  if (!custUser) {
    const custHash = await bcrypt.hash("Customer@2026!", 12);
    custUser = await prisma.user.create({
      data: {
        email: sampleCustEmail,
        mobile: "9845022332",
        name: "Varun Menon",
        passwordHash: custHash,
        accountType: "CUSTOMER",
        isActive: true,
        emailVerified: true,
        termsAcceptedAt: new Date(),
      },
    });
  }
  if (customerRoleId) {
    await prisma.userRole.upsert({
      where: { userId_roleId: { userId: custUser.id, roleId: customerRoleId } },
      update: {},
      create: { userId: custUser.id, roleId: customerRoleId },
    });
  }
  const existingCustomerRow = await prisma.customer.findUnique({ where: { mobile: "9845022332" } });
  if (existingCustomerRow && !existingCustomerRow.userId) {
    await prisma.customer.update({
      where: { id: existingCustomerRow.id },
      data: { userId: custUser.id, email: sampleCustEmail },
    });
  }

  // 6. Seed WebsiteSection order & visibility
  for (const sec of DEFAULT_SECTIONS) {
    await prisma.websiteSection.upsert({
      where: { key: sec.key },
      update: {},
      create: sec,
    });
  }

  // Seed default JSON arrays into SiteSetting if empty
  const site = await prisma.siteSetting.findUnique({ where: { id: 1 } });
  if (site) {
    const updates: Record<string, string> = {};
    if (!site.aboutHighlightsJson || site.aboutHighlightsJson === "[]") {
      updates.aboutHighlightsJson = JSON.stringify(DEFAULT_ABOUT_HIGHLIGHTS);
    }
    if (!site.aboutStatsJson || site.aboutStatsJson === "[]") {
      updates.aboutStatsJson = JSON.stringify(DEFAULT_ABOUT_STATS);
    }
    if (!site.whyChooseJson || site.whyChooseJson === "[]") {
      updates.whyChooseJson = JSON.stringify(DEFAULT_WHY_CHOOSE);
    }
    if (!site.navLinksJson || site.navLinksJson === "[]") {
      updates.navLinksJson = JSON.stringify(DEFAULT_NAV_LINKS);
    }
    if (Object.keys(updates).length > 0) {
      await prisma.siteSetting.update({ where: { id: 1 }, data: updates });
    }
  }

  // 7. Sync ServicePricing table from Service records
  const services = await prisma.service.findMany();
  for (const svc of services) {
    const tiers = [
      { carType: "HATCHBACK", price: svc.priceHatchback },
      { carType: "SEDAN", price: svc.priceSedan },
      { carType: "SUV", price: svc.priceSuv },
      { carType: "LUXURY", price: svc.priceLuxury },
    ];
    for (const tier of tiers) {
      await prisma.servicePricing.upsert({
        where: { serviceId_carType: { serviceId: svc.id, carType: tier.carType } },
        update: { price: tier.price, durationMinutes: svc.durationMinutes },
        create: {
          serviceId: svc.id,
          carType: tier.carType,
          price: tier.price,
          durationMinutes: svc.durationMinutes,
        },
      });
    }
  }

  // 8. Backfill Invoices, Payments (for COMPLETED), BookingStatusHistory & StaffAssignments
  const bookings = await prisma.booking.findMany({ orderBy: { createdAt: "asc" } });
  const taxRate = site?.taxEnabled ? site.taxRatePercent : 0;
  const invPrefix = site?.invoicePrefix || "INV";
  const year = new Date().getFullYear();
  let invSeq = 1;

  for (const b of bookings) {
    const histCount = await prisma.bookingStatusHistory.count({ where: { bookingId: b.id } });
    if (histCount === 0) {
      await prisma.bookingStatusHistory.create({
        data: {
          bookingId: b.id,
          fromStatus: null,
          toStatus: b.status,
          changedByRole: "SYSTEM",
          note: "Initial seeded status",
        },
      });
    }

    const existingInv = await prisma.invoice.findUnique({ where: { bookingId: b.id } });
    if (!existingInv) {
      const subtotal = b.servicePrice;
      const taxAmount = Math.round((subtotal * taxRate) / 100);
      const totalAmount = subtotal + taxAmount;
      const invoiceNumber = `${invPrefix}-${year}-${String(invSeq++).padStart(4, "0")}`;
      const isPaid = b.status === "COMPLETED";
      const invStatus = b.status === "CANCELLED" ? "VOID" : isPaid ? "PAID" : "UNPAID";

      const inv = await prisma.invoice.create({
        data: {
          invoiceNumber,
          bookingId: b.id,
          customerId: b.customerId,
          subtotal,
          taxRate,
          taxAmount,
          discountAmount: 0,
          totalAmount,
          status: invStatus,
          notes: site?.invoiceTerms ?? null,
          issuedAt: b.createdAt,
        },
      });

      if (isPaid) {
        await prisma.payment.create({
          data: {
            invoiceId: inv.id,
            bookingId: b.id,
            amount: totalAmount,
            method: invSeq % 2 === 0 ? "UPI" : "CARD",
            status: "COMPLETED",
            referenceNo: `PAY-${b.bookingCode}`,
            paidAt: b.createdAt,
          },
        });
        await prisma.booking.update({
          where: { id: b.id },
          data: { paymentStatus: "PAID" },
        });
      }
    }

    // Assign active staff to today's/upcoming bookings so Staff Dashboard immediately shows real jobs
    if (
      (b.status === "WASHING_IN_PROGRESS" || b.status === "VEHICLE_RECEIVED" || b.status === "CONFIRMED") &&
      (primaryWasherId || seniorStaffId)
    ) {
      const targetStaffId = b.status === "VEHICLE_RECEIVED" ? seniorStaffId ?? primaryWasherId : primaryWasherId ?? seniorStaffId;
      if (targetStaffId) {
        await prisma.staffAssignment.upsert({
          where: { bookingId_staffUserId: { bookingId: b.id, staffUserId: targetStaffId } },
          update: {},
          create: {
            bookingId: b.id,
            staffUserId: targetStaffId,
            roleInJob: b.status === "VEHICLE_RECEIVED" ? "Lead Detailer" : "Wash Specialist",
            status: b.status === "WASHING_IN_PROGRESS" ? "IN_PROGRESS" : "ASSIGNED",
            startedAt: b.status === "WASHING_IN_PROGRESS" ? new Date() : null,
          },
        });
      }
    }
  }

  // Initial welcome announcement if notifications table is empty
  const notifCount = await prisma.notification.count();
  if (notifCount === 0) {
    await prisma.notification.create({
      data: {
        targetRole: "ALL",
        type: "ANNOUNCEMENT",
        title: "Welcome to Mahaal Syndicate Platform",
        message: "Multi-role dashboards, granular permissions, website CMS, billing, and audit logging are now active.",
      },
    });
  }

  console.log("RBAC & extensions seeded successfully.");
  console.log("Demo accounts (local testing only):");
  console.log("  Manager:      manager@maahalsyndicate.com / Staff@2026!");
  console.log("  Receptionist: reception@maahalsyndicate.com / Staff@2026!");
  console.log("  Senior Staff: senior@maahalsyndicate.com / Staff@2026!");
  console.log("  Car Washer:   washer@maahalsyndicate.com / Staff@2026!");
  console.log("  Accountant:   accounts@maahalsyndicate.com / Staff@2026!");
  console.log("  Customer:     customer@maahalsyndicate.com / Customer@2026!");
}

if (require.main === module) {
  const prisma = new PrismaClient();
  seedRbacAndExtensions(prisma)
    .catch((err) => {
      console.error(err);
      process.exit(1);
    })
    .finally(() => prisma.$disconnect());
}
