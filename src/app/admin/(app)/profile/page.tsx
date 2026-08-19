import { ProfileEditor } from "@/components/admin/profile-editor";
import { getAdminPage } from "@/lib/queries";
import { redirect } from "next/navigation";

export const metadata = { title: "Perfil" };

export default async function ProfilePage() {
  const page = await getAdminPage();
  if (!page) redirect("/admin");
  return <ProfileEditor initial={page} />;
}
