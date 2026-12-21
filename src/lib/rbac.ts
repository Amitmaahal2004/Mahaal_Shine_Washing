export const PERMISSION_MODULES = [
  { key: "dashboard", label: "Dashboard" },
  { key: "bookings", label: "Bookings" },
  { key: "customers", label: "Customers" },
  { key: "services", label: "Services" },
  { key: "staff", label: "Staff" },
  { key: "website_content", label: "Website Content" },
  { key: "gallery", label: "Gallery" },
  { key: "testimonials", label: "Testimonials" },
  { key: "reports", label: "Reports" },
  { key: "financial_data", label: "Financial Data" },
  { key: "settings", label: "Settings" },
  { key: "invoices", label: "Invoices" },
] as const;

export const PERMISSION_ACTIONS = [
  { key: "view", label: "View" },
  { key: "create", label: "Create" },
  { key: "edit", label: "Edit" },
  { key: "delete", label: "Delete" },
  { key: "export", label: "Export" },
  { key: "manage", label: "Manage" },
] as const;

export type PermissionModule = (typeof PERMISSION_MODULES)[number]["key"];
export type PermissionAction = (typeof PERMISSION_ACTIONS)[number]["key"];

export interface PermissionDefinition {
  key: string;
  module: PermissionModule;
  action: PermissionAction;
  description: string;
}

export const ALL_PERMISSIONS: PermissionDefinition[] = PERMISSION_MODULES.flatMap(
  (mod) =>
    PERMISSION_ACTIONS.map((act) => ({
      key: `${mod.key}.${act.key}`,
      module: mod.key,
      action: act.key,
      description: `${act.label} ${mod.label.toLowerCase()}`,
    }))
);

export const ALL_PERMISSION_KEYS: string[] = ALL_PERMISSIONS.map((p) => p.key);

export interface RoleTemplate {
  slug: string;
  name: string;
  description: string;
  dashboardType: "ADMIN" | "STAFF" | "CUSTOMER";
  isSystem: boolean;
  permissions: string[];
}

export const DEFAULT_ROLE_TEMPLATES: RoleTemplate[] = [
  {
    slug: "super-admin",
    name: "Super Admin",
    description: "Unrestricted full platform access across all modules, users, roles, CMS, and financials.",
    dashboardType: "ADMIN",
    isSystem: true,
    permissions: ALL_PERMISSION_KEYS,
  },
  {
    slug: "manager",
    name: "Manager",
    description: "Manages bookings, staff assignments, customers, services, and operational reports.",
    dashboardType: "ADMIN",
    isSystem: true,
    permissions: [
      "dashboard.view",
      "bookings.view", "bookings.create", "bookings.edit", "bookings.export", "bookings.manage",
      "customers.view", "customers.create", "customers.edit",
      "services.view", "services.edit",
      "staff.view", "staff.manage",
      "gallery.view", "gallery.create", "gallery.edit",
      "testimonials.view", "testimonials.create", "testimonials.edit",
      "reports.view", "reports.export",
      "invoices.view",
    ],
  },
  {
    slug: "receptionist",
    name: "Receptionist",
    description: "Handles front-desk bookings and customer records with no financial or settings access.",
    dashboardType: "ADMIN",
    isSystem: true,
    permissions: [
      "dashboard.view",
      "bookings.view", "bookings.create", "bookings.edit",
      "customers.view", "customers.create", "customers.edit",
      "services.view",
      "staff.view",
    ],
  },
  {
    slug: "car-washer",
    name: "Car Washer",
    description: "Views assigned detailing jobs, updates wash status, and logs job notes only.",
    dashboardType: "STAFF",
    isSystem: true,
    permissions: ["dashboard.view"],
  },
  {
    slug: "senior-staff",
    name: "Senior Staff",
    description: "Executes assigned detailing jobs, updates status, adds notes, and uploads before/after photos.",
    dashboardType: "STAFF",
    isSystem: true,
    permissions: [
      "dashboard.view",
      "bookings.edit",
      "gallery.create",
      "services.view",
    ],
  },
  {
    slug: "accountant",
    name: "Accountant",
    description: "Manages invoices, payments, and exports financial reports with no website content access.",
    dashboardType: "ADMIN",
    isSystem: true,
    permissions: [
      "dashboard.view",
      "bookings.view", "bookings.export",
      "customers.view",
      "reports.view", "reports.export",
      "financial_data.view", "financial_data.export",
      "invoices.view", "invoices.create", "invoices.edit", "invoices.export", "invoices.manage",
    ],
  },
  {
    slug: "customer",
    name: "Customer",
    description: "Self-service portal for managing personal car wash bookings, tracking, and invoices.",
    dashboardType: "CUSTOMER",
    isSystem: true,
    permissions: [],
  },
];

export interface AuthUser {
  id: string;
  email: string;
  mobile: string | null;
  name: string;
  accountType: "ADMIN" | "STAFF" | "CUSTOMER";
  avatarUrl: string | null;
  isActive: boolean;
  isBlocked: boolean;
  emailVerified: boolean;
  roles: Array<{
    id: string;
    slug: string;
    name: string;
    dashboardType: string;
  }>;
  permissions: string[];
  isSuperAdmin: boolean;
  dashboardType: "ADMIN" | "STAFF" | "CUSTOMER";
}

export function hasPermission(user: AuthUser | null, key: string): boolean {
  if (!user) return false;
  if (user.isSuperAdmin) return true;
  return user.permissions.includes(key);
}

export function hasAnyPermission(user: AuthUser | null, keys: string[]): boolean {
  if (!user) return false;
  if (user.isSuperAdmin) return true;
  return keys.some((k) => user.permissions.includes(k));
}

export function getDashboardPath(user: Pick<AuthUser, "accountType" | "dashboardType" | "isSuperAdmin">): string {
  if (user.isSuperAdmin || user.accountType === "ADMIN" || user.dashboardType === "ADMIN") {
    return "/admin";
  }
  if (user.accountType === "STAFF" || user.dashboardType === "STAFF") {
    return "/staff";
  }
  return "/dashboard";
}

export function computeEffectivePermissions(input: {
  isSuperAdmin: boolean;
  rolePermissionKeys: string[];
  userOverrides: Array<{ key: string; effect: string }>;
}): string[] {
  if (input.isSuperAdmin) {
    return [...ALL_PERMISSION_KEYS];
  }
  const set = new Set<string>(input.rolePermissionKeys);
  // Apply ALLOW first, then DENY (explicit DENY always wins)
  for (const ov of input.userOverrides) {
    if (ov.effect === "ALLOW") set.add(ov.key);
  }
  for (const ov of input.userOverrides) {
    if (ov.effect === "DENY") set.delete(ov.key);
  }
  return Array.from(set).sort();
}
