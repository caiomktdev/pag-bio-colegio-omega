"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BarChart3,
  ExternalLink,
  LayoutDashboard,
  Link2,
  LogOut,
  Palette,
  Share2,
  UserRound,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

const NAV = [
  { href: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/links", label: "Links", icon: Link2 },
  { href: "/admin/profile", label: "Perfil", icon: UserRound },
  { href: "/admin/social", label: "Redes", icon: Share2 },
  { href: "/admin/appearance", label: "Aparência", icon: Palette },
  { href: "/admin/analytics", label: "Analytics", icon: BarChart3 },
];

export function AdminShell({
  children,
  name,
}: {
  children: React.ReactNode;
  name: string;
}) {
  const pathname = usePathname();
  const router = useRouter();

  const logout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    toast.success("Sessão encerrada.");
    router.replace("/admin");
    router.refresh();
  };

  return (
    <div className="min-h-screen bg-[#F5F7FA] text-slate-dark">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4">
          <div className="flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo/logo-colegio-site.webp" alt="" className="h-8 w-auto" />
            <div className="hidden sm:block">
              <p className="font-display text-sm font-bold tracking-tight">Colégio Ômega</p>
              <p className="text-[11px] text-slate-muted">Painel da página de links</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/"
              target="_blank"
              className="hidden items-center gap-1 rounded-full border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-text hover:border-brand-blue hover:text-brand-blue sm:inline-flex"
            >
              Visualizar <ExternalLink className="size-3.5" />
            </Link>
            <span className="hidden rounded-full bg-brand-blue-dim px-3 py-1.5 text-xs font-semibold text-brand-blue-dark md:inline">
              👤 {name}
            </span>
            <button
              type="button"
              onClick={logout}
              className="inline-flex size-9 items-center justify-center rounded-full text-slate-text hover:bg-muted"
              aria-label="Sair"
            >
              <LogOut className="size-4" />
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto flex max-w-7xl gap-8 px-4 py-6 pb-24 md:pb-10">
        <aside className="hidden w-56 shrink-0 md:block">
          <nav className="sticky top-24 space-y-1">
            {NAV.map((item) => {
              const active = pathname === item.href;
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-semibold transition",
                    active
                      ? "bg-white text-brand-blue shadow-sm"
                      : "text-slate-text hover:bg-white/70"
                  )}
                >
                  <Icon className="size-4" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </aside>
        <main className="min-w-0 flex-1">{children}</main>
      </div>

      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 backdrop-blur md:hidden">
        <div className="grid grid-cols-6">
          {NAV.map((item) => {
            const active = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex flex-col items-center gap-1 py-2.5 text-[10px] font-semibold",
                  active ? "text-brand-blue" : "text-slate-muted"
                )}
              >
                <Icon className="size-4" />
                {item.label}
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
