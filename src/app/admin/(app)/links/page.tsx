import { LinksManager } from "@/components/admin/links-manager";
import { getAdminPage } from "@/lib/queries";
import { redirect } from "next/navigation";

export const metadata = { title: "Links" };

export default async function LinksPage() {
  const page = await getAdminPage();
  if (!page) redirect("/admin");
  return <LinksManager initial={page} />;
}
