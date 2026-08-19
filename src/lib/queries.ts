import { DEFAULT_PAGE } from "@/lib/defaults";
import { createClient } from "@/lib/supabase/server";
import type {
  AnalyticsSummary,
  LinkItem,
  PagePayload,
  PageSettings,
  Profile,
  SocialLink,
} from "@/lib/types";
import { isSupabaseConfigured } from "@/lib/utils";

const HIDDEN_PUBLIC_TITLES = new Set(["Conteúdos", "Portal do Aluno"]);

function publicLinks(links: LinkItem[] | null | undefined) {
  return (links ?? []).filter(
    (link) => link.is_active && !HIDDEN_PUBLIC_TITLES.has(link.title)
  );
}

export async function getPublicPage(): Promise<PagePayload> {
  if (!isSupabaseConfigured()) return DEFAULT_PAGE;

  try {
    const supabase = await createClient();

    const [profileRes, linksRes, socialsRes, settingsRes] = await Promise.all([
      supabase.from("profiles").select("*").limit(1).maybeSingle(),
      supabase.from("links").select("*").eq("is_active", true).order("position"),
      supabase
        .from("social_links")
        .select("*")
        .eq("is_active", true)
        .order("position"),
      supabase.from("page_settings").select("*").limit(1).maybeSingle(),
    ]);

    return {
      profile: (profileRes.data as Profile) ?? DEFAULT_PAGE.profile,
      links: publicLinks((linksRes.data as LinkItem[]) ?? DEFAULT_PAGE.links),
      socials: (socialsRes.data as SocialLink[]) ?? DEFAULT_PAGE.socials.filter((s) => s.is_active),
      settings: (settingsRes.data as PageSettings) ?? DEFAULT_PAGE.settings,
    };
  } catch {
    return DEFAULT_PAGE;
  }
}

export async function getAdminPage(): Promise<PagePayload | null> {
  if (!isSupabaseConfigured()) return null;

  const supabase = await createClient();

  const [profileRes, linksRes, socialsRes, settingsRes] = await Promise.all([
    supabase.from("profiles").select("*").limit(1).maybeSingle(),
    supabase.from("links").select("*").order("position"),
    supabase.from("social_links").select("*").order("position"),
    supabase.from("page_settings").select("*").limit(1).maybeSingle(),
  ]);

  if (profileRes.error || linksRes.error || socialsRes.error || settingsRes.error) {
    throw new Error("Não foi possível carregar o conteúdo.");
  }

  return {
    profile: (profileRes.data as Profile) ?? DEFAULT_PAGE.profile,
    links: (linksRes.data as LinkItem[]) ?? [],
    socials: (socialsRes.data as SocialLink[]) ?? [],
    settings: (settingsRes.data as PageSettings) ?? DEFAULT_PAGE.settings,
  };
}

export async function getAnalyticsSummary(): Promise<AnalyticsSummary> {
  const empty: AnalyticsSummary = {
    today: 0,
    last_7_days: 0,
    last_30_days: 0,
    top_links: [],
    top_social: [],
    by_day: [],
  };

  if (!isSupabaseConfigured()) return empty;

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("analytics_summary");

  if (error || !data) return empty;
  return data as AnalyticsSummary;
}

export async function getCurrentAdmin() {
  if (!isSupabaseConfigured()) return null;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: admin } = await supabase
    .from("admin_users")
    .select("id, role, display_name")
    .eq("id", user.id)
    .maybeSingle();

  if (!admin) return null;
  return { user, admin };
}
