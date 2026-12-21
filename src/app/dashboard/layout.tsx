import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { CustomerShell } from "@/components/customer/CustomerShell";

export const dynamic = "force-dynamic";

export default async function CustomerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/dashboard");

  return (
    <CustomerShell userName={user.name} roleLabel={user.roles[0]?.name ?? "Customer"}>
      {children}
    </CustomerShell>
  );
}
