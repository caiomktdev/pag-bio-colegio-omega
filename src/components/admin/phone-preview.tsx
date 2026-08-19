"use client";

import { PublicPageView } from "@/components/public/public-page-view";
import type { PagePayload } from "@/lib/types";

export function PhonePreview({ data }: { data: PagePayload }) {
  return (
    <div className="hidden xl:block">
      <div className="sticky top-24">
        <p className="mb-3 text-xs font-bold tracking-[0.16em] text-slate-muted uppercase">
          Pré-visualização
        </p>
        <div className="overflow-hidden rounded-[2.4rem] border-[10px] border-slate-900 bg-white shadow-2xl">
          <div className="h-[620px] w-[310px] overflow-y-auto pointer-events-none">
            <PublicPageView data={data} interactive={false} />
          </div>
        </div>
      </div>
    </div>
  );
}
