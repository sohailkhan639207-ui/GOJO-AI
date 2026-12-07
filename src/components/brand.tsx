import { cn } from "@/lib/utils";

export function BrandMark({ className }: { className?: string }) {
  return (
    <div className={cn("relative grid size-10 shrink-0 rotate-45 place-items-center rounded-[10px] border border-primary/60 bg-primary/5 shadow-gold", className)} aria-hidden="true">
      <span className="-rotate-45 font-display text-2xl leading-none text-primary">G</span>
      <span className="absolute inset-1 rounded-[7px] border border-primary/15" />
    </div>
  );
}

export function BrandLockup({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <BrandMark className={compact ? "size-8 rounded-lg" : ""} />
      {!compact && (
        <div>
          <div className="font-display text-xl tracking-wide text-foreground">GOJO <span className="text-primary">AI</span></div>
          <div className="text-[9px] font-semibold uppercase tracking-[0.24em] text-muted-foreground">Social command center</div>
        </div>
      )}
    </div>
  );
}