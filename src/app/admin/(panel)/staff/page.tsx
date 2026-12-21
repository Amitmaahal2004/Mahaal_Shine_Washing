import { getPublicSettings } from "@/lib/data";
import { getCurrentUser } from "@/lib/auth";
import { hasPermission } from "@/lib/rbac";
import { StaffManager } from "@/components/admin/StaffManager";

export default async function AdminStaffPage() {
  const [settings, user] = await Promise.all([getPublicSettings(), getCurrentUser()]);
  return (
    <StaffManager
      currencySymbol={settings.currencySymbol}
      currencyCode={settings.currencyCode}
      permissions={{
        canCreate: Boolean(user && hasPermission(user, "staff.create")),
        canEdit: Boolean(user && hasPermission(user, "staff.edit")),
        canDelete: Boolean(user && hasPermission(user, "staff.delete")),
        canManage: Boolean(user && hasPermission(user, "staff.manage")),
      }}
    />
  );
}
