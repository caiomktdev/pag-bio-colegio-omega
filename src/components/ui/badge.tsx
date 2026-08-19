import { cn } from "@/lib/utils";

export function Badge({
  className,
  variant = "default",
  ...props
}: React.ComponentProps<"span"> & { variant?: "default" | "success" | "muted" }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold",
        variant === "default" && "bg-brand-blue-dim text-brand-blue-dark",
        variant === "success" && "bg-emerald-50 text-emerald-700",
        variant === "muted" && "bg-slate-100 text-slate-500",
        className
      )}
      {...props}
    />
  );
}
