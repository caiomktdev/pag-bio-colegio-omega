import { PublicPageClient } from "@/components/public/public-page-client";
import { getPublicPage } from "@/lib/queries";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPublicPage();
  return {
    title: `${page.profile.name} | Links`,
    description: page.profile.description || page.profile.tagline || undefined,
    icons: page.profile.favicon_url
      ? { icon: [{ url: page.profile.favicon_url }] }
      : undefined,
    openGraph: {
      title: page.profile.name,
      description: page.profile.description || undefined,
      images: page.profile.og_image_url ? [page.profile.og_image_url] : undefined,
      locale: "pt_BR",
      type: "website",
    },
  };
}

export default async function HomePage() {
  const page = await getPublicPage();
  return <PublicPageClient data={page} />;
}
