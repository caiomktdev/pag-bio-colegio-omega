import { formatNumber } from "@/lib/utils";
import type { AnalyticsSummary } from "@/lib/types";

const SOCIAL_LABEL: Record<string, string> = {
  whatsapp: "WhatsApp",
  instagram: "Instagram",
  facebook: "Facebook",
  tiktok: "TikTok",
  youtube: "YouTube",
};

export function AnalyticsView({ data }: { data: AnalyticsSummary }) {
  const max = Math.max(1, ...data.by_day.map((d) => d.clicks));
  const ranking = [
    ...data.top_links.map((item) => ({ label: item.title, clicks: item.clicks })),
    ...data.top_social.map((item) => ({
      label: SOCIAL_LABEL[item.platform] || item.platform,
      clicks: item.clicks,
    })),
  ]
    .sort((a, b) => b.clicks - a.clicks)
    .slice(0, 8);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl font-extrabold">Analytics</h1>
        <p className="mt-1 text-slate-text">Cliques na página pública, sem dados pessoais desnecessários.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Cliques hoje" value={data.today} />
        <Stat label="Últimos 7 dias" value={data.last_7_days} />
        <Stat label="Últimos 30 dias" value={data.last_30_days} />
      </div>

      <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="mb-4 font-display font-bold">Cliques por dia</h2>
        <div className="flex h-40 items-end gap-2">
          {data.by_day.length ? (
            data.by_day.map((day) => (
              <div key={day.day} className="flex flex-1 flex-col items-center gap-2">
                <div
                  className="w-full rounded-t-lg bg-brand-blue/80"
                  style={{ height: `${Math.max(6, (day.clicks / max) * 100)}%` }}
                  title={`${day.clicks} cliques`}
                />
                <span className="text-[10px] text-slate-muted">
                  {day.day.slice(8)}
                </span>
              </div>
            ))
          ) : (
            <p className="text-sm text-slate-muted">Ainda não há cliques registrados.</p>
          )}
        </div>
      </section>

      <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="mb-4 font-display font-bold">Links mais clicados</h2>
        <ol className="space-y-3">
          {ranking.filter((item) => item.clicks > 0).length ? (
            ranking
              .filter((item) => item.clicks > 0)
              .map((item, index) => (
                <li key={item.label} className="flex items-center justify-between gap-3">
                  <span className="text-sm">
                    <span className="mr-2 font-bold text-brand-blue">{index + 1}.</span>
                    {item.label}
                  </span>
                  <span className="text-sm font-semibold text-slate-text">
                    {formatNumber(item.clicks)} cliques
                  </span>
                </li>
              ))
          ) : (
            <p className="text-sm text-slate-muted">Os cliques aparecerão aqui conforme a página for usada.</p>
          )}
        </ol>
      </section>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
      <p className="text-sm text-slate-muted">{label}</p>
      <p className="mt-2 font-display text-4xl font-extrabold">{formatNumber(value)}</p>
    </div>
  );
}
