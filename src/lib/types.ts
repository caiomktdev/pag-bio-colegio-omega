export type AdminRole = "owner" | "editor";

export type LinkType = "default" | "featured" | "whatsapp" | "external";

export type AnimationSpeed = "slow" | "normal" | "fast";

export type SocialPlatform =
  | "whatsapp"
  | "instagram"
  | "facebook"
  | "tiktok"
  | "youtube";

export type Profile = {
  id: string;
  logo_url: string | null;
  avatar_url: string | null;
  favicon_url: string | null;
  og_image_url: string | null;
  name: string;
  description: string | null;
  tagline: string | null;
  image_alt: string | null;
  created_at: string;
  updated_at: string;
};

export type LinkItem = {
  id: string;
  title: string;
  description: string | null;
  url: string;
  icon: string;
  image_url: string | null;
  type: LinkType;
  position: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

export type SocialLink = {
  id: string;
  platform: SocialPlatform;
  url: string;
  position: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

export type PageSettings = {
  id: string;
  primary_color: string;
  secondary_color: string;
  text_color: string;
  card_radius: number;
  background_intensity: number;
  animation_intensity: number;
  background_animation: boolean;
  animation_speed: AnimationSpeed;
  particles_enabled: boolean;
  parallax_enabled: boolean;
  updated_at: string;
};

export type PagePayload = {
  profile: Profile;
  links: LinkItem[];
  socials: SocialLink[];
  settings: PageSettings;
};

export type AnalyticsSummary = {
  today: number;
  last_7_days: number;
  last_30_days: number;
  top_links: { id: string; title: string; clicks: number }[];
  top_social: { id: string; platform: string; clicks: number }[];
  by_day: { day: string; clicks: number }[];
};
