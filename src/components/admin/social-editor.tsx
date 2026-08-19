"use client";

import { useMemo, useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { PhonePreview } from "@/components/admin/phone-preview";
import { SaveBar } from "@/components/admin/save-bar";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { publishPublicPage } from "@/lib/actions";
import { SOCIAL_META } from "@/lib/defaults";
import { createClient } from "@/lib/supabase/client";
import type { PagePayload, SocialLink } from "@/lib/types";
import { sanitizeUrl } from "@/lib/utils";
import { toast } from "sonner";

export function SocialEditor({ initial }: { initial: PagePayload }) {
  const [socials, setSocials] = useState(initial.socials);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(JSON.stringify(initial.socials));
  const dirty = JSON.stringify(socials) !== saved;

  const preview: PagePayload = useMemo(
    () => ({
      ...initial,
      socials: socials.filter((item) => item.is_active && item.url),
      links: initial.links.filter((link) => link.is_active),
    }),
    [initial, socials]
  );

  const update = (id: string, patch: Partial<SocialLink>) => {
    setSocials((current) => current.map((item) => (item.id === id ? { ...item, ...patch } : item)));
  };

  const move = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= socials.length) return;
    const next = [...socials];
    const current = next[index];
    const swap = next[target];
    if (!current || !swap) return;
    next[index] = swap;
    next[target] = current;
    setSocials(next.map((entry, position) => ({ ...entry, position })));
  };

  const save = async () => {
    setSaving(true);
    try {
      const supabase = createClient();
      const results = await Promise.all(
        socials.map((item) =>
          supabase
            .from("social_links")
            .update({
              url: item.url ? sanitizeUrl(item.url) : "",
              is_active: item.is_active,
              position: item.position,
            })
            .eq("id", item.id)
        )
      );
      if (results.some((result) => result.error)) throw new Error("fail");
      await publishPublicPage();
      setSaved(JSON.stringify(socials));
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
        <h1 className="font-display text-3xl font-extrabold">Redes sociais</h1>
        <p className="mt-1 mb-6 text-slate-text">O ícone é associado automaticamente a cada rede.</p>
        <div className="space-y-4">
          {socials.map((item, index) => {
            const meta = SOCIAL_META[item.platform];
            return (
              <div key={item.id} className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="mb-3 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <div className="flex flex-col">
                      <button
                        type="button"
                        className="text-slate-muted hover:text-brand-blue disabled:opacity-30"
                        disabled={index === 0}
                        onClick={() => move(index, -1)}
                        aria-label="Subir"
                      >
                        <ChevronUp className="size-4" />
                      </button>
                      <button
                        type="button"
                        className="text-slate-muted hover:text-brand-blue disabled:opacity-30"
                        disabled={index === socials.length - 1}
                        onClick={() => move(index, 1)}
                        aria-label="Descer"
                      >
                        <ChevronDown className="size-4" />
                      </button>
                    </div>
                    <p className="font-display font-bold">{meta.label}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-muted">
                      {item.is_active ? "● Ativo" : "○ Inativo"}
                    </span>
                    <Switch
                      checked={item.is_active}
                      onCheckedChange={(is_active) => update(item.id, { is_active })}
                    />
                  </div>
                </div>
                <Label className="sr-only" htmlFor={item.id}>
                  URL {meta.label}
                </Label>
                <Input
                  id={item.id}
                  placeholder={meta.placeholder}
                  value={item.url}
                  onChange={(event) => update(item.id, { url: event.target.value })}
                />
              </div>
            );
          })}
        </div>
        <SaveBar dirty={dirty} saving={saving} onSave={save} />
      </div>
      <PhonePreview data={preview} />
    </div>
  );
}
