"use client";

import { useMemo, useState } from "react";
import { ImageUpload } from "@/components/admin/image-upload";
import { PhonePreview } from "@/components/admin/phone-preview";
import { SaveBar } from "@/components/admin/save-bar";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { publishPublicPage } from "@/lib/actions";
import type { PagePayload, Profile } from "@/lib/types";
import { createClient } from "@/lib/supabase/client";
import { profileSchema } from "@/lib/validations";
import { toast } from "sonner";

export function ProfileEditor({ initial }: { initial: PagePayload }) {
  const [profile, setProfile] = useState<Profile>(initial.profile);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(JSON.stringify(initial.profile));

  const dirty = JSON.stringify(profile) !== saved;
  const preview: PagePayload = useMemo(
    () => ({ ...initial, profile, links: initial.links.filter((l) => l.is_active) }),
    [initial, profile]
  );

  const set = <K extends keyof Profile>(key: K, value: Profile[K]) => {
    setProfile((current) => ({ ...current, [key]: value }));
  };

  const save = async () => {
    const parsed = profileSchema.safeParse(profile);
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message || "Revise os campos.");
      return;
    }
    setSaving(true);
    try {
      const supabase = createClient();
      const { error } = await supabase
        .from("profiles")
        .update(parsed.data)
        .eq("id", profile.id);
      if (error) throw error;
      await publishPublicPage();
      setSaved(JSON.stringify(profile));
      toast.success("Alterações salvas com sucesso.");
    } catch {
      toast.error("Não foi possível salvar as alterações.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_340px]">
      <div>
        <h1 className="font-display text-3xl font-extrabold">Perfil</h1>
        <p className="mt-1 mb-6 text-slate-text">Logo, nome e textos da página pública.</p>
        <div className="space-y-5 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
          <ImageUpload label="Logo" value={profile.logo_url} folder="logo" onChange={(url) => set("logo_url", url)} />
          <ImageUpload
            label="Imagem de perfil"
            value={profile.avatar_url}
            folder="avatar"
            onChange={(url) => set("avatar_url", url)}
          />
          <div className="space-y-1.5">
            <Label htmlFor="name">Nome</Label>
            <Input id="name" value={profile.name} onChange={(e) => set("name", e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="description">Descrição</Label>
            <Textarea
              id="description"
              value={profile.description ?? ""}
              onChange={(e) => set("description", e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="tagline">Frase institucional</Label>
            <Input
              id="tagline"
              value={profile.tagline ?? ""}
              onChange={(e) => set("tagline", e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="alt">Texto alternativo da imagem</Label>
            <Input
              id="alt"
              value={profile.image_alt ?? ""}
              onChange={(e) => set("image_alt", e.target.value)}
            />
          </div>
          <ImageUpload
            label="Favicon"
            value={profile.favicon_url}
            folder="favicon"
            kind="favicon"
            onChange={(url) => set("favicon_url", url)}
          />
          <ImageUpload
            label="Imagem de compartilhamento"
            value={profile.og_image_url}
            folder="og"
            onChange={(url) => set("og_image_url", url)}
          />
        </div>
        <SaveBar dirty={dirty} saving={saving} onSave={save} />
      </div>
      <PhonePreview data={preview} />
    </div>
  );
}
