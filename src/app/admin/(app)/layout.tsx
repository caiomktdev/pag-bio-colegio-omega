import { AdminShell } from "@/components/admin/admin-shell";
import { getCurrentAdmin } from "@/lib/queries";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function AdminAppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const current = await getCurrentAdmin();
  if (!current) redirect("/admin");

  return (
    <AdminShell name={current.admin.display_name || "Administrador"}>
      {children}
    </AdminShell>
  );
}
