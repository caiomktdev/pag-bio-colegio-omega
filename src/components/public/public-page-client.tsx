"use client";

import { PublicPageView } from "@/components/public/public-page-view";
import type { LinkItem, PagePayload } from "@/lib/types";
import { detectDevice, sanitizeUrl } from "@/lib/utils";

async function track(payload: { linkId?: string; socialId?: string }) {
  try {
    await fetch("/api/click", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...payload,
        device: detectDevice(navigator.userAgent),
      }),
    });
  } catch {
    // tracking must never block navigation
  }
}

export function PublicPageClient({ data }: { data: PagePayload }) {
  const openLink = async (link: LinkItem) => {
    const url = sanitizeUrl(link.url);
    if (!url) return;
    void track({ linkId: link.id });
    window.open(url, "_blank", "noopener,noreferrer");
  };

  return (
    <PublicPageView data={data} onLinkClick={openLink} />
  );
}
