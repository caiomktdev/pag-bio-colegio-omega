"use client";

import { useRef, useState } from "react";
import { ImagePlus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/alert-dialog";
import { removeMedia, uploadMedia } from "@/lib/upload";
import { toast } from "sonner";

export function ImageUpload({
  label,
  value,
  folder,
  kind = "default",
  onChange,
}: {
  label: string;
  value: string | null;
  folder: string;
  kind?: "default" | "favicon";
  onChange: (url: string | null) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const onFile = async (file?: File) => {
    if (!file) return;
    setBusy(true);
    try {
      const previous = value;
      const url = await uploadMedia(file, folder, kind);
      onChange(url);
      if (previous && previous !== url) await removeMedia(previous);
      toast.success("Imagem enviada.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Falha no upload.");
    } finally {
      setBusy(false);
    }
  };

  const onRemove = async () => {
    setBusy(true);
    try {
      await removeMedia(value);
      onChange(null);
      toast.success("Imagem removida.");
    } catch {
      toast.error("Não foi possível remover a imagem.");
    } finally {
      setBusy(false);
      setConfirmOpen(false);
    }
  };

  return (
    <div className="space-y-2">
      <p className="text-sm font-semibold text-slate-dark">{label}</p>
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="flex size-20 items-center justify-center overflow-hidden rounded-2xl border border-dashed border-slate-300 bg-muted"
        >
          {value ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={value} alt="" className="size-full object-contain p-1" />
          ) : (
            <ImagePlus className="size-5 text-slate-muted" />
          )}
        </button>
        <div className="flex flex-col gap-2">
          <Button type="button" variant="outline" size="sm" disabled={busy} onClick={() => inputRef.current?.click()}>
            {busy ? "Enviando..." : "Upload"}
          </Button>
          {value ? (
            <Button type="button" variant="ghost" size="sm" onClick={() => setConfirmOpen(true)}>
              <Trash2 /> Remover
            </Button>
          ) : null}
        </div>
        <input
          ref={inputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp,image/svg+xml,image/x-icon"
          className="hidden"
          onChange={(event) => onFile(event.target.files?.[0])}
        />
      </div>
      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="Apagar imagem?"
        description="Essa imagem será removida do armazenamento e da página pública após salvar."
        confirmLabel="Apagar"
        onConfirm={onRemove}
      />
    </div>
  );
}
