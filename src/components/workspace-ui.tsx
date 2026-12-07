import type { ReactNode } from "react";
import { AlertCircle, Inbox } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { formatStatus } from "@/lib/workspace-types";

export function PageHeader({ eyebrow, title, description, actions }: { eyebrow: string; title: string; description: string; actions?: ReactNode }) {
  return <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><div className="mb-2 text-[10px] font-bold uppercase tracking-[0.22em] text-primary">{eyebrow}</div><h1 className="font-display text-4xl tracking-tight sm:text-5xl">{title}</h1><p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">{description}</p></div>{actions && <div className="flex shrink-0 flex-wrap gap-2">{actions}</div>}</div>;
}

export function DemoNotice({ children = "Demo mode records workflow validation only. No external provider is called and no output is presented as real AI work." }: { children?: ReactNode }) {
  return <div className="mb-6 flex items-start gap-3 rounded-xl border border-primary/20 bg-primary/5 px-4 py-3 text-xs leading-5 text-muted-foreground"><AlertCircle className="mt-0.5 size-4 shrink-0 text-primary" /><div>{children}</div></div>;
}

export function StatusBadge({ status, className }: { status: string; className?: string }) {
  const tone = ["approved", "connected", "completed", "verified", "published", "configured", "ready"].includes(status) ? "border-success/30 bg-success/10 text-success" : ["rejected", "error", "failed", "blocked"].includes(status) ? "border-destructive/30 bg-destructive/10 text-destructive" : ["pending", "running", "pending_approval", "changes_requested", "not_configured", "disconnected", "needs_review"].includes(status) ? "border-warning/30 bg-warning/10 text-warning" : "border-border bg-muted text-muted-foreground";
  return <Badge variant="outline" className={cn("font-medium capitalize", tone, className)}>{formatStatus(status)}</Badge>;
}

export function EmptyState({ title, description, action }: { title: string; description: string; action?: ReactNode }) {
  return <Card className="border-dashed bg-card/50"><CardContent className="flex flex-col items-center px-6 py-14 text-center"><div className="grid size-12 place-items-center rounded-2xl border border-primary/20 bg-primary/5"><Inbox className="size-5 text-primary" /></div><h3 className="mt-4 font-display text-2xl">{title}</h3><p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">{description}</p>{action && <div className="mt-5">{action}</div>}</CardContent></Card>;
}

export function MetricCard({ label, value, note, icon }: { label: string; value: string | number; note: string; icon: ReactNode }) {
  return <Card className="panel-premium overflow-hidden"><CardContent className="p-5"><div className="flex items-center justify-between"><span className="text-xs font-medium text-muted-foreground">{label}</span><span className="text-primary">{icon}</span></div><div className="mt-4 font-display text-4xl">{value}</div><div className="mt-1 text-[11px] text-muted-foreground">{note}</div></CardContent></Card>;
}

export function FieldLabel({ children }: { children: ReactNode }) {
  return <div className="mb-2 text-xs font-semibold text-foreground">{children}</div>;
}