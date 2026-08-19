"use client";

import { useMemo, useState } from "react";
import { PhonePreview } from "@/components/admin/phone-preview";
import { SaveBar } from "@/components/admin/save-bar";
import { ConfirmDialog } from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { publishPublicPage } from "@/lib/actions";
import { DEFAULT_SETTINGS } from "@/lib/defaults";
import { createClient } from "@/lib/supabase/client";
import type { AnimationSpeed, PagePayload, PageSettings } from "@/lib/types";
import { settingsSchema } from "@/lib/validations";
import { toast } from "sonner";

export function AppearanceEditor({ initial }: { initial: PagePayload }) {
  const [settings, setSettings] = useState<PageSettings>(initial.settings);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(JSON.stringify(initial.settings));
  const [resetOpen, setResetOpen] = useState(false);
  const dirty = JSON.stringify(settings) !== saved;

  const preview: PagePayload = useMemo(
    () => ({
      ...initial,
      settings,
      links: initial.links.filter((link) => link.is_active),
    }),
    [initial, settings]
  );

  const set = <K extends keyof PageSettings>(key: K, value: PageSettings[K]) => {
    setSettings((current) => ({ ...current, [key]: value }));
  };

  const save = async () => {
    const parsed = settingsSchema.safeParse(settings);
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message || "Revise as configurações.");
      return;
    }
    setSaving(true);
    try {
      const supabase = createClient();
      const { error } = await supabase
        .from("page_settings")
        .update(parsed.data)
        .eq("id", settings.id);
      if (error) throw error;
      await publishPublicPage();
      setSaved(JSON.stringify(settings));
      toast.success("Alterações salvas com sucesso.");
    } catch {
      toast.error("Não foi possível salvar as alterações.");
    } finally {
      setSaving(false);
    }
  };

  const reset = () => {
    setSettings({
      ...settings,
      ...DEFAULT_SETTINGS,
      id: settings.id,
      updated_at: settings.updated_at,
    });
    setResetOpen(false);
  };

  return (
    <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_340px]">
      <div>
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="font-display text-3xl font-extrabold">Aparência</h1>
            <p className="mt-1 text-slate-text">Cores, fundo e movimento da página pública.</p>
          </div>
          <Button variant="outline" onClick={() => setResetOpen(true)}>
            Restaurar
          </Button>
        </div>

        <div className="space-y-6 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="grid gap-4 sm:grid-cols-3">
            <ColorField label="Cor principal" value={settings.primary_color} onChange={(v) => set("primary_color", v)} />
            <ColorField label="Cor secundária" value={settings.secondary_color} onChange={(v) => set("secondary_color", v)} />
            <ColorField label="Cor do texto" value={settings.text_color} onChange={(v) => set("text_color", v)} />
          </div>

          <RangeField
            label="Arredondamento dos cards"
            value={settings.card_radius}
            min={8}
            max={40}
            onChange={(v) => set("card_radius", v)}
          />
          <RangeField
            label="Intensidade do background"
            value={settings.background_intensity}
            min={0}
            max={100}
            onChange={(v) => set("background_intensity", v)}
          />
          <RangeField
            label="Intensidade das animações"
            value={settings.animation_intensity}
            min={0}
            max={100}
            onChange={(v) => set("animation_intensity", v)}
          />

          <div className="flex items-center justify-between rounded-2xl bg-muted px-4 py-3">
            <div>
              <p className="font-semibold">Background animado</p>
              <p className="text-xs text-slate-muted">Movimento suave das manchas de cor</p>
            </div>
            <Switch
              checked={settings.background_animation}
              onCheckedChange={(v) => set("background_animation", v)}
            />
          </div>

          <div>
            <Label>Velocidade</Label>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {(["slow", "normal", "fast"] as AnimationSpeed[]).map((speed) => (
                <button
                  key={speed}
                  type="button"
                  onClick={() => set("animation_speed", speed)}
                  className={`rounded-2xl border px-3 py-2 text-sm font-semibold ${
                    settings.animation_speed === speed
                      ? "border-brand-blue bg-brand-blue-dim text-brand-blue"
                      : "border-slate-200"
                  }`}
                >
                  {speed === "slow" ? "Lenta" : speed === "fast" ? "Rápida" : "Normal"}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between rounded-2xl bg-muted px-4 py-3">
            <div>
              <p className="font-semibold">Partículas</p>
              <p className="text-xs text-slate-muted">Pontos suaves no fundo</p>
            </div>
            <Switch
              checked={settings.particles_enabled}
              onCheckedChange={(v) => set("particles_enabled", v)}
            />
          </div>

          <div className="flex items-center justify-between rounded-2xl bg-muted px-4 py-3">
            <div>
              <p className="font-semibold">Parallax</p>
              <p className="text-xs text-slate-muted">O fundo acompanha o movimento do cursor</p>
            </div>
            <Switch
              checked={settings.parallax_enabled}
              onCheckedChange={(v) => set("parallax_enabled", v)}
            />
          </div>
        </div>
        <SaveBar dirty={dirty} saving={saving} onSave={save} />
      </div>
      <PhonePreview data={preview} />
      <ConfirmDialog
        open={resetOpen}
        onOpenChange={setResetOpen}
        title="Restaurar aparência?"
        description="As cores e o fundo voltam ao padrão do Colégio Ômega. Você ainda precisa salvar para publicar."
        confirmLabel="Restaurar"
        onConfirm={reset}
      />
    </div>
  );
}

function ColorField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="space-y-1.5">
      <Label>{label}</Label>
      <div className="flex items-center gap-2">
        <input
          type="color"
          value={value}
          onChange={(event) => onChange(event.target.value.toUpperCase())}
          className="size-11 cursor-pointer rounded-xl border border-slate-200 bg-white p-1"
        />
        <Input value={value} onChange={(event) => onChange(event.target.value)} />
      </div>
    </div>
  );
}

function RangeField({
  label,
  value,
  min,
  max,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
}) {
  return (
    <div className="space-y-2">
      <div className="flex justify-between text-sm">
        <Label>{label}</Label>
        <span className="text-slate-muted">{value}</span>
      </div>
      <Slider value={[value]} min={min} max={max} onValueChange={(v) => onChange(v[0] ?? value)} />
    </div>
  );
}
