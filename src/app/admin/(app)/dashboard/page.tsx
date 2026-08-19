import { getAdminPage, getAnalyticsSummary } from "@/lib/queries";
import { formatNumber } from "@/lib/utils";
import Link from "next/link";
import { ArrowUpRight, BarChart3, Link2, Palette, Share2, UserRound } from "lucide-react";

export const metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const [page, analytics] = await Promise.all([getAdminPage(), getAnalyticsSummary()]);
  const activeLinks = page?.links.filter((link) => link.is_active).length ?? 0;

  const shortcuts = [
    { href: "/admin/profile", label: "Perfil", desc: "Logo, nome e textos", icon: UserRound },
    { href: "/admin/links", label: "Links", desc: "Criar, ordenar e ativar", icon: Link2 },
    { href: "/admin/social", label: "Redes sociais", desc: "WhatsApp, Instagram e mais", icon: Share2 },
    { href: "/admin/appearance", label: "Aparência", desc: "Cores, fundo e animações", icon: Palette },
    { href: "/admin/analytics", label: "Analytics", desc: "Cliques e desempenho", icon: BarChart3 },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl font-extrabold tracking-tight">Página de Links</h1>
        <p className="mt-1 text-slate-text">Gerencie a presença digital do Colégio Ômega.</p>
      </div>

      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-slate-muted">Página publicada</p>
            <p className="mt-1 flex items-center gap-2 font-display text-xl font-bold">
              <span className="size-2.5 rounded-full bg-emerald-500" />
              Online
            </p>
          </div>
          <Link
            href="/"
            target="_blank"
            className="inline-flex items-center gap-1 text-sm font-bold text-brand-blue"
          >
            Visualizar página <ArrowUpRight className="size-4" />
          </Link>
        </div>
      </section>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-muted">Links ativos</p>
          <p className="mt-2 font-display text-4xl font-extrabold">{activeLinks}</p>
        </div>
        <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-muted">Cliques (30 dias)</p>
          <p className="mt-2 font-display text-4xl font-extrabold">
            {formatNumber(analytics.last_30_days)}
          </p>
        </div>
      </div>

      <section>
        <h2 className="mb-3 font-display text-lg font-bold">Conteúdo</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {shortcuts.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-brand-blue/40"
              >
                <Icon className="mb-3 size-5 text-brand-blue" />
                <p className="font-display font-bold">{item.label}</p>
                <p className="text-sm text-slate-text">{item.desc}</p>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
