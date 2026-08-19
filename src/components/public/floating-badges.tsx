import {
  BookOpen,
  GraduationCap,
  Heart,
  Star,
  Target,
  Trophy,
} from "lucide-react";

const BADGES = [
  {
    label: "Excelência",
    icon: Trophy,
    color: "#E6BE1E",
    className: "left-[calc(50%-248px)] top-[34%] hidden -translate-x-full xl:block",
    delay: "0s",
    duration: "5.4s",
  },
  {
    label: "Aprendizado",
    icon: BookOpen,
    color: "#0586F9",
    className: "left-[calc(50%-260px)] top-[50%] hidden -translate-x-full xl:block",
    delay: "0.8s",
    duration: "6.2s",
  },
  {
    label: "Acolhimento",
    icon: Heart,
    color: "#38BDF8",
    className: "left-[calc(50%-240px)] top-[66%] hidden -translate-x-full xl:block",
    delay: "1.4s",
    duration: "5.8s",
  },
  {
    label: "Formação",
    icon: GraduationCap,
    color: "#0586F9",
    className: "left-[calc(50%+248px)] top-[36%] hidden xl:block",
    delay: "0.4s",
    duration: "6s",
  },
  {
    label: "Resultados",
    icon: Target,
    color: "#0469C7",
    className: "left-[calc(50%+260px)] top-[52%] hidden xl:block",
    delay: "1.1s",
    duration: "5.6s",
  },
  {
    label: "Destaque",
    icon: Star,
    color: "#E6BE1E",
    className: "left-[calc(50%+240px)] top-[68%] hidden xl:block",
    delay: "1.8s",
    duration: "6.4s",
  },
] as const;

export function FloatingBadges() {
  return (
    <>
      {BADGES.map((badge) => {
        const Icon = badge.icon;
        return (
          <div key={badge.label} className={`absolute z-20 ${badge.className}`}>
            <div
              className="flex items-center gap-2 rounded-full border border-white/80 bg-white/90 px-3.5 py-2 shadow-[0_8px_24px_rgba(15,23,42,0.08)] backdrop-blur-sm"
              style={{
                animation: `float-y ${badge.duration} ease-in-out infinite`,
                animationDelay: badge.delay,
              }}
            >
              <Icon className="icon-bob size-4" style={{ color: badge.color }} />
              <span className="text-sm font-semibold text-slate-dark">{badge.label}</span>
            </div>
          </div>
        );
      })}
    </>
  );
}
