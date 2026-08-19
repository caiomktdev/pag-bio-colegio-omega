import { AnimatedBackground } from "@/components/public/animated-background";
import { FloatingBadges } from "@/components/public/floating-badges";
import { PublicLinkCard } from "@/components/public/link-card";
import type { LinkItem, PagePayload } from "@/lib/types";

export function PublicPageView({
  data,
  interactive = true,
  onLinkClick,
}: {
  data: PagePayload;
  interactive?: boolean;
  onLinkClick?: (link: LinkItem) => void;
}) {
  const { profile, links, settings } = data;
  const visibleLinks = links.filter(
    (link) =>
      link.is_active &&
      link.title !== "Conteúdos" &&
      link.title !== "Portal do Aluno"
  );
  const logo = profile.logo_url || profile.avatar_url;

  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-white" style={{ color: settings.text_color }}>
      <AnimatedBackground settings={settings} />
      <FloatingBadges />

      <div className="relative z-10 mx-auto flex w-full max-w-[480px] flex-1 flex-col px-5 pb-8 pt-10 sm:pt-14">
        <header className="animate-fade-up mb-8 flex flex-col items-center text-center">
          <div className="flex w-max max-w-full flex-col items-stretch">
            {logo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={logo}
                alt={profile.image_alt || profile.name}
                className="animate-float-y mb-4 h-auto w-0 min-w-full drop-shadow-[0_10px_24px_rgba(5,134,249,0.18)]"
              />
            ) : null}
            {profile.tagline ? (
              <p
                className="whitespace-nowrap text-[11px] font-bold tracking-[0.18em] uppercase"
                style={{ color: settings.primary_color }}
              >
                {profile.tagline}
              </p>
            ) : null}
          </div>
        </header>

        <div className="flex flex-col gap-4">
          {visibleLinks.map((link, index) => (
            <div
              key={link.id}
              className="animate-fade-up"
              style={{ animationDelay: `${120 + index * 55}ms` }}
            >
              <PublicLinkCard
                link={link}
                settings={settings}
                onClick={interactive ? onLinkClick : undefined}
              />
            </div>
          ))}
        </div>
      </div>

      <footer className="relative z-10 mt-auto border-t border-white/60 bg-white/35 px-5 py-4 text-center shadow-[0_-12px_40px_rgba(5,134,249,0.08)] backdrop-blur-2xl">
        <p className="text-[13px] font-medium tracking-wide text-slate-muted">
          Feito com ❤️ por{" "}
          <a
            href="https://www.instagram.com/moovehubb/"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-primary transition-opacity hover:opacity-80"
          >
            Moove Hubb
          </a>
        </p>
      </footer>
    </div>
  );
}
