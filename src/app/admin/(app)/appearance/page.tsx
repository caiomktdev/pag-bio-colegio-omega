import { AppearanceEditor } from "@/components/admin/appearance-editor";
import { getAdminPage } from "@/lib/queries";
import { redirect } from "next/navigation";

export const metadata = { title: "Aparência" };

export default async function AppearancePage() {
  const page = await getAdminPage();
  if (!page) redirect("/admin");
  return <AppearanceEditor initial={page} />;
}
