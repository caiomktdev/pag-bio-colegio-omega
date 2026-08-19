import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { clickSchema } from "@/lib/validations";
import { detectDevice, isSupabaseConfigured } from "@/lib/utils";

export async function POST(request: NextRequest) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ ok: true, skipped: true });
  }

  const body = await request.json().catch(() => null);
  const parsed = clickSchema.safeParse(body);
  if (!parsed.success || (!parsed.data.linkId && !parsed.data.socialId)) {
    return NextResponse.json({ error: "Payload inválido" }, { status: 400 });
  }

  const ua = request.headers.get("user-agent") || "";
  const referrer = (request.headers.get("referer") || "").slice(0, 400);
  const device = parsed.data.device ?? detectDevice(ua);

  const supabase = await createClient();
  const { error } = await supabase.from("analytics_events").insert({
    link_id: parsed.data.linkId ?? null,
    social_id: parsed.data.socialId ?? null,
    event_type: parsed.data.socialId ? "social_click" : "click",
    device,
    referrer: referrer || null,
    user_agent: ua.slice(0, 280) || null,
  });

  if (error) {
    return NextResponse.json({ error: "Não foi possível registrar o clique" }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
