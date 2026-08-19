import { SocialEditor } from "@/components/admin/social-editor";
import { getAdminPage } from "@/lib/queries";
import { redirect } from "next/navigation";

export const metadata = { title: "Redes sociais" };

export default async function SocialPage() {
  const page = await getAdminPage();
  if (!page) redirect("/admin");
  return <SocialEditor initial={page} />;
}
