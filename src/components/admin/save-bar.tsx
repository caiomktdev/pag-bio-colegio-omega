import { cn } from "@/lib/utils";

export function SaveBar({
  dirty,
  saving,
  onSave,
}: {
  dirty: boolean;
  saving: boolean;
  onSave: () => void;
}) {
  return (
    <div className="sticky bottom-20 z-20 mt-8 flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white/95 px-4 py-3 shadow-lg backdrop-blur md:bottom-6">
      <p className="text-sm font-medium">
        {dirty ? (
          <span className="text-amber-600">● Alterações não salvas</span>
        ) : (
          <span className="text-emerald-600">✓ Alterações salvas</span>
        )}
      </p>
      <button
        type="button"
        disabled={!dirty || saving}
        onClick={onSave}
        className={cn(
          "rounded-full px-5 py-2 text-sm font-bold text-white transition",
          dirty ? "bg-brand-blue hover:bg-brand-blue-dark" : "bg-slate-300"
        )}
      >
        {saving ? "Salvando..." : "Salvar alterações"}
      </button>
    </div>
  );
}
