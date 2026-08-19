import type {
  AnimationSpeed,
  LinkItem,
  PagePayload,
  PageSettings,
  Profile,
  SocialLink,
} from "@/lib/types";

export const DEFAULT_PROFILE: Profile = {
  id: "local-profile",
  logo_url: "/logo/logo-colegio-site.webp",
  avatar_url: "/logo/logo-colegio-site.webp",
  favicon_url: "/favicon/favicon.webp",
  og_image_url: "/logo/logo-colegio-site.webp",
  name: "Colégio Ômega",
  description: "A escola particular número 1 no Enem em toda a região!",
  tagline: "Excelência em cada detalhe.",
  image_alt: "Logo do Colégio Ômega",
  created_at: new Date(0).toISOString(),
  updated_at: new Date(0).toISOString(),
};

export const DEFAULT_SETTINGS: PageSettings = {
  id: "local-settings",
  primary_color: "#0586F9",
  secondary_color: "#FFFFFF",
  text_color: "#0F172A",
  card_radius: 24,
  background_intensity: 55,
  animation_intensity: 50,
  background_animation: true,
  animation_speed: "normal" satisfies AnimationSpeed,
  particles_enabled: true,
  parallax_enabled: true,
  updated_at: new Date(0).toISOString(),
};

export const DEFAULT_LINKS: LinkItem[] = [
  {
    id: "l1",
    title: "Matrículas 2027",
    description: "Garanta a vaga do seu filho",
    url: "https://colegioomegamuriae.com.br/#matriculas",
    icon: "graduation-cap",
    image_url: null,
    type: "featured",
    position: 0,
    is_active: true,
    created_at: new Date(0).toISOString(),
    updated_at: new Date(0).toISOString(),
  },
  {
    id: "l2",
    title: "Fale com o Time Ômega",
    description: "Atendimento rápido pelo WhatsApp",
    url: "https://wa.me/553237214301",
    icon: "message-circle",
    image_url: null,
    type: "whatsapp",
    position: 1,
    is_active: true,
    created_at: new Date(0).toISOString(),
    updated_at: new Date(0).toISOString(),
  },
  {
    id: "l3",
    title: "Conheça o Colégio",
    description: "Proposta pedagógica, estrutura e resultados",
    url: "https://colegioomegamuriae.com.br",
    icon: "school",
    image_url: null,
    type: "default",
    position: 2,
    is_active: true,
    created_at: new Date(0).toISOString(),
    updated_at: new Date(0).toISOString(),
  },
  {
    id: "l4",
    title: "Eventos",
    description: "Agenda e experiências da comunidade Ômega",
    url: "https://colegioomegamuriae.com.br/#eventos",
    icon: "calendar",
    image_url: null,
    type: "default",
    position: 3,
    is_active: true,
    created_at: new Date(0).toISOString(),
    updated_at: new Date(0).toISOString(),
  },
];

export const DEFAULT_SOCIALS: SocialLink[] = [
  {
    id: "s1",
    platform: "whatsapp",
    url: "https://wa.me/553237214301",
    position: 0,
    is_active: true,
    created_at: new Date(0).toISOString(),
    updated_at: new Date(0).toISOString(),
  },
  {
    id: "s2",
    platform: "instagram",
    url: "https://www.instagram.com/colegioomegamuriae/",
    position: 1,
    is_active: true,
    created_at: new Date(0).toISOString(),
    updated_at: new Date(0).toISOString(),
  },
  {
    id: "s3",
    platform: "facebook",
    url: "",
    position: 2,
    is_active: false,
    created_at: new Date(0).toISOString(),
    updated_at: new Date(0).toISOString(),
  },
  {
    id: "s4",
    platform: "tiktok",
    url: "",
    position: 3,
    is_active: false,
    created_at: new Date(0).toISOString(),
    updated_at: new Date(0).toISOString(),
  },
  {
    id: "s5",
    platform: "youtube",
    url: "",
    position: 4,
    is_active: false,
    created_at: new Date(0).toISOString(),
    updated_at: new Date(0).toISOString(),
  },
];

export const DEFAULT_PAGE: PagePayload = {
  profile: DEFAULT_PROFILE,
  links: DEFAULT_LINKS,
  socials: DEFAULT_SOCIALS,
  settings: DEFAULT_SETTINGS,
};

export const SOCIAL_META: Record<
  SocialLink["platform"],
  { label: string; placeholder: string }
> = {
  whatsapp: { label: "WhatsApp", placeholder: "https://wa.me/5532..." },
  instagram: {
    label: "Instagram",
    placeholder: "https://instagram.com/colegioomegamuriae",
  },
  facebook: { label: "Facebook", placeholder: "https://facebook.com/..." },
  tiktok: { label: "TikTok", placeholder: "https://tiktok.com/@..." },
  youtube: { label: "YouTube", placeholder: "https://youtube.com/@..." },
};

export const LINK_ICONS = [
  "graduation-cap",
  "message-circle",
  "school",
  "calendar",
  "book-open",
  "layout-dashboard",
  "link",
  "star",
  "megaphone",
  "map-pin",
  "phone",
  "globe",
  "users",
  "sparkles",
] as const;

export const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/svg+xml",
  "image/x-icon",
  "image/vnd.microsoft.icon",
];

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
export const MAX_FAVICON_BYTES = 1024 * 1024;
