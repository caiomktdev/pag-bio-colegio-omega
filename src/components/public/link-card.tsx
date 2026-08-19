import { LinkIcon } from "@/components/icons";
import type { LinkItem, PageSettings } from "@/lib/types";
import { cn } from "@/lib/utils";

export function PublicLinkCard({
  link,
  settings,
  onClick,
}: {
  link: LinkItem;
  settings: PageSettings;
  onClick?: (link: LinkItem) => void;
}) {
  const featured = link.type === "featured";
  const whatsapp = link.type === "whatsapp";
  const solid = featured || whatsapp;
  const radius = `${Math.max(settings.card_radius, 18)}px`;
  const background = featured
    ? settings.primary_color
    : whatsapp
      ? `color-mix(in srgb, ${settings.primary_color} 72%, white)`
      : settings.secondary_color;
  const color = solid ? "#fff" : settings.primary_color;
  const descriptionColor = solid ? "rgba(255,255,255,0.86)" : "#64748b";

  const content = (
    <div
      className={cn(
        "group flex w-full items-center gap-4 overflow-hidden border px-5 py-[18px] text-left transition duration-300 ease-[var(--ease-premium)] hover:-translate-y-1 hover:scale-[1.015]"
      )}
      style={{
        borderRadius: radius,
        background,
        color,
        borderColor: solid ? "transparent" : "#e8eef5",
        boxShadow: solid
          ? "0 10px 28px rgba(5,134,249,0.22)"
          : "0 8px 24px rgba(15,23,42,0.06)",
      }}
    >
      {link.image_url ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={link.image_url}
          alt=""
          className="size-16 shrink-0 rounded-full object-cover"
        />
      ) : (
        <span
          className="flex size-16 shrink-0 items-center justify-center rounded-full"
          style={{
            background: solid ? "rgba(255,255,255,0.18)" : `${settings.primary_color}14`,
            color: solid ? "#fff" : settings.primary_color,
          }}
        >
          <LinkIcon name={link.icon} className="icon-motion size-6" />
        </span>
      )}
      <span className="min-w-0 flex-1">
        <span className="block font-display text-[17px] font-bold leading-tight tracking-[-0.01em]">
          {link.title}
        </span>
        {link.description ? (
          <span className="mt-1 block text-[13.5px] leading-snug" style={{ color: descriptionColor }}>
            {link.description}
          </span>
        ) : null}
      </span>
    </div>
  );

  if (onClick) {
    return (
      <button type="button" className="block w-full" onClick={() => onClick(link)}>
        {content}
      </button>
    );
  }

  return (
    <a href={link.url} target="_blank" rel="noopener noreferrer" className="block">
      {content}
    </a>
  );
}
