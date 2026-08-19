import {
  BookOpen,
  Calendar,
  Globe,
  GraduationCap,
  LayoutDashboard,
  Link2,
  MapPin,
  Megaphone,
  MessageCircle,
  Phone,
  School,
  Sparkles,
  Star,
  Users,
  type LucideIcon,
} from "lucide-react";

const MAP: Record<string, LucideIcon> = {
  "graduation-cap": GraduationCap,
  "message-circle": MessageCircle,
  school: School,
  calendar: Calendar,
  "book-open": BookOpen,
  "layout-dashboard": LayoutDashboard,
  link: Link2,
  star: Star,
  megaphone: Megaphone,
  "map-pin": MapPin,
  phone: Phone,
  globe: Globe,
  users: Users,
  sparkles: Sparkles,
};

export function LinkIcon({
  name,
  className,
}: {
  name: string;
  className?: string;
}) {
  const Icon = MAP[name] ?? Link2;
  return <Icon className={className} />;
}
