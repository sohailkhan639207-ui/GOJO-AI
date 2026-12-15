import { Link } from "@tanstack/react-router";
import { Activity, ArrowRight, CheckCheck, CircleDollarSign, Clapperboard, PlugZap, Sparkles } from "lucide-react";
import { useWorkspace } from "@/lib/workspace-query";
import { formatDate } from "@/lib/workspace-types";
import { EmptyState, MetricCard, PageHeader, StatusBadge } from "@/components/workspace-ui";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const blockedSystems = [
  ["YouTube OAuth", "Three channel identities and encrypted refresh-token storage are not connected."],
  ["AI video generation", "No verified video-generation adapter is configured."],
  ["Rendering worker", "No durable FFmpeg worker is configured."],
  ["YouTube publishing", "Official upload adapter is not implemented; publishing stays paused."],
  ["Analytics import", "No verified YouTube analytics importer is connected."],
] as const;

export function OverviewPage() {
  const data = useWorkspace();
  const pending = data.approvals.filter((item) => item.status === "pending").length;
  const cost = data.agentRuns.reduce((sum, run) => sum + run.actual_cost_usd, 0) + data.integrations.reduce((sum, item) => sum + item.actual_cost_usd, 0);
  const realRuns = data.agentRuns.filter((run) => run.mode === "live");
  const realWorkflows = data.workflows.filter((workflow) => workflow.mode === "live");

  return <>
    <PageHeader eyebrow="Live-only command overview" title={`Welcome${data.profile?.display_name ? `, ${data.profile.display_name}` : ""}.`} description="Only persisted workspace records and verified provider results appear here. Unconfigured systems are never shown as active." />
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <MetricCard label="Agent definitions" value={data.agents.length} note="Definitions, not a claim that every agent is running" icon={<Sparkles className="size-5" />} />
      <MetricCard label="Awaiting approval" value={pending} note="Only recorded human-review requests" icon={<CheckCheck className="size-5" />} />
      <MetricCard label="Draft projects" value={data.videos.filter(video => !["published"].includes(video.status)).length} note="Project records; not rendered videos" icon={<Clapperboard className="size-5" />} />
      <MetricCard label="Recorded provider cost" value={`$${cost.toFixed(2)}`} note="Persisted usage only" icon={<CircleDollarSign className="size-5" />} />
    </div>
    <div className="mt-6 grid gap-6 xl:grid-cols-[1fr_.9fr]">
      <Card>
        <CardHeader><CardTitle className="font-display text-2xl">Production readiness</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          {blockedSystems.map(([name, detail]) => <div key={name} className="flex flex-col gap-2 border-b pb-4 last:border-0 last:pb-0 sm:flex-row sm:items-start sm:justify-between"><div className="min-w-0"><h3 className="text-sm font-semibold">{name}</h3><p className="mt-1 text-xs leading-5 text-muted-foreground">{detail}</p></div><StatusBadge status="not_configured" /></div>)}
          <Button asChild variant="outline"><Link to="/integrations">Open integrations <ArrowRight /></Link></Button>
        </CardContent>
      </Card>
      <Card>
        <CardHeader><CardTitle className="font-display text-2xl">Verified activity</CardTitle></CardHeader>
        <CardContent>
          <div className="mb-4 grid grid-cols-2 gap-3">
            <div className="rounded-lg border p-3"><div className="text-2xl font-semibold tabular-nums">{realRuns.length}</div><p className="mt-1 text-xs text-muted-foreground">Live agent runs</p></div>
            <div className="rounded-lg border p-3"><div className="text-2xl font-semibold tabular-nums">{realWorkflows.length}</div><p className="mt-1 text-xs text-muted-foreground">Live workflows</p></div>
          </div>
          {data.activity.length === 0 ? <EmptyState title="No recorded activity" description="Real workspace actions will appear here after they complete." /> : <div className="space-y-4">{data.activity.slice(0, 8).map((log) => <div key={log.id} className="flex gap-3"><Activity className="mt-0.5 size-4 shrink-0 text-muted-foreground" /><div className="min-w-0"><div className="break-words text-xs font-medium">{log.action}</div><div className="mt-1 text-[10px] text-muted-foreground">{formatDate(log.created_at)}</div></div></div>)}</div>}
          <Button asChild variant="ghost" size="sm" className="mt-4"><Link to="/activity">View audit log <ArrowRight /></Link></Button>
        </CardContent>
      </Card>
    </div>
  </>;
}
