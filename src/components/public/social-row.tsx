import {
  Facebook,
  Instagram,
  MessageCircle,
  Youtube,
} from "lucide-react";
import type { SocialLink, SocialPlatform } from "@/lib/types";

function TikTokIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
      <path d="M14.5 3c.4 2.6 1.9 4.4 4.5 4.7v3.1c-1.6.1-3.1-.4-4.4-1.3v6.8A6.8 6.8 0 1 1 11 9.6v3.2a3.6 3.6 0 1 0 2.5 3.4V3z" />
    </svg>
  );
}

const SOCIAL_ICONS: Record<SocialPlatform, typeof Instagram> = {
  whatsapp: MessageCircle,
  instagram: Instagram,
  facebook: Facebook,
  tiktok: TikTokIcon as typeof Instagram,
  youtube: Youtube,
};

export function SocialRow({
  socials,
  color,
  onClick,
}: {
  socials: SocialLink[];
  color: string;
  onClick?: (social: SocialLink) => void;
}) {
  const visible = socials.filter((s) => s.is_active && s.url);

  if (!visible.length) return null;

  return (
    <div className="flex items-center justify-center gap-3">
      {visible.map((social) => {
        const Icon = SOCIAL_ICONS[social.platform];
        const inner = (
          <span
            className="group flex size-12 items-center justify-center rounded-full border bg-white shadow-[0_6px_16px_rgba(15,23,42,0.06)] transition duration-300 hover:-translate-y-1 hover:scale-110 hover:shadow-[0_10px_24px_rgba(5,134,249,0.16)]"
            style={{ borderColor: `${color}40`, color }}
          >
            <Icon className="icon-bob size-5 transition-transform duration-300 group-hover:scale-110" />
            <span className="sr-only">{social.platform}</span>
          </span>
        );

        if (onClick) {
          return (
            <button key={social.id} type="button" onClick={() => onClick(social)}>
              {inner}
            </button>
          );
        }

        return (
          <a key={social.id} href={social.url} target="_blank" rel="noopener noreferrer">
            {inner}
          </a>
        );
      })}
    </div>
  );
}
