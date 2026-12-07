import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Activity, ArrowRight, CheckCheck, CircleDollarSign, Play, Sparkles } from "lucide-react";
import { useWorkspace } from "@/lib/workspace-query";
import { PIPELINE_STAGES, stageIndex } from "@/lib/workflow";
import { formatDate } from "@/lib/workspace-types";
import { advanceDemoWorkflow, createDemoWorkflow } from "@/lib/workspace.functions";
import { useWorkspaceAction } from "@/hooks/use-workspace-action";
import { DemoNotice, EmptyState, MetricCard, PageHeader, StatusBadge } from "@/components/workspace-ui";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export function OverviewPage() {
  const data = useWorkspace();
  const [topicTitle, setTopicTitle] = useState("");
  const createWorkflow = useWorkspaceAction(createDemoWorkflow, "Demo workflow created.");
  const advanceWorkflow = useWorkspaceAction(advanceDemoWorkflow);
  const latest = data.workflows[0];
  const currentIndex = latest ? stageIndex(latest.current_stage) : -1;
  const pending = data.approvals.filter((item) => item.status === "pending").length;
  const cost = data.agentRuns.reduce((sum, run) => sum + run.actual_cost_usd, 0) + data.integrations.reduce((sum, item) => sum + item.actual_cost_usd, 0);

  return <>
    <PageHeader eyebrow="Command overview" title={`Good to see you${data.profile?.display_name ? `, ${data.profile.display_name}` : ""}.`} description="A live view of your private production operation. Every number below comes from your workspace records." />
    <DemoNotice />
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <MetricCard label="Registered agents" value={data.agents.length} note="Across six departments" icon={<Sparkles className="size-5" />} />
      <MetricCard label="Awaiting approval" value={pending} note="Publishing locked for these projects" icon={<CheckCheck className="size-5" />} />
      <MetricCard label="Video projects" value={data.videos.length} note="Draft through published states" icon={<Activity className="size-5" />} />
      <MetricCard label="Tracked provider cost" value={`$${cost.toFixed(2)}`} note="Actual recorded usage only" icon={<CircleDollarSign className="size-5" />} />
    </div>
    <Card className="panel-premium mt-6"><CardHeader><CardTitle className="font-display text-2xl">Production pipeline</CardTitle></CardHeader><CardContent><div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6">{PIPELINE_STAGES.map((stage, index) => <div key={stage.id} className={cn("rounded-xl border p-3", latest && index < currentIndex && "border-success/25 bg-success/5", latest && index === currentIndex && "border-primary/40 bg-primary/10")}><div className="flex items-center justify-between"><span className="text-[10px] font-bold text-muted-foreground">{String(index + 1).padStart(2, "0")}</span>{latest && index === currentIndex && <span className="size-1.5 rounded-full bg-primary" />}</div><div className="mt-2 text-xs font-semibold">{stage.label}</div></div>)}</div>{!latest && <p className="mt-4 text-xs text-muted-foreground">Start a demo workflow to track these stages. No stage creates external content.</p>}</CardContent></Card>
    <div className="mt-6 grid gap-6 xl:grid-cols-[1fr_.8fr]">
      <Card><CardHeader><CardTitle className="font-display text-2xl">Demo orchestration</CardTitle></CardHeader><CardContent><form className="flex flex-col gap-2 sm:flex-row" onSubmit={(event) => { event.preventDefault(); createWorkflow.mutate({ topicTitle }); setTopicTitle(""); }}><Input value={topicTitle} onChange={(event) => setTopicTitle(event.target.value)} placeholder="Your real topic brief" minLength={3} required /><Button disabled={createWorkflow.isPending}>Start demo</Button></form><div className="mt-5 space-y-3">{data.workflows.length === 0 ? <EmptyState title="No workflow runs yet" description="Create a demo run to see stage tracking without AI or paid calls." /> : data.workflows.slice(0, 5).map((workflow) => <div key={workflow.id} className="flex flex-col gap-3 rounded-xl border p-4 sm:flex-row sm:items-center sm:justify-between"><div><div className="text-sm font-semibold">{data.topics.find((topic) => topic.id === workflow.topic_id)?.title ?? "Workflow"}</div><div className="mt-1 flex flex-wrap items-center gap-2"><StatusBadge status={workflow.status} /><span className="text-xs capitalize text-muted-foreground">{workflow.current_stage.replaceAll("_", " ")}</span></div></div><Button size="sm" variant="outline" disabled={advanceWorkflow.isPending} onClick={() => advanceWorkflow.mutate({ workflowId: workflow.id })}><Play />Advance demo</Button></div>)}</div></CardContent></Card>
      <Card><CardHeader className="flex flex-row items-center justify-between"><CardTitle className="font-display text-2xl">Recent activity</CardTitle><Button asChild variant="ghost" size="sm"><Link to="/activity">View all <ArrowRight /></Link></Button></CardHeader><CardContent>{data.activity.length === 0 ? <p className="text-sm text-muted-foreground">Activity appears after workspace actions.</p> : <div className="space-y-4">{data.activity.slice(0, 7).map((log) => <div key={log.id} className="flex gap-3"><span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary" /><div><div className="text-xs font-medium">{log.action}</div><div className="mt-1 text-[10px] text-muted-foreground">{formatDate(log.created_at)}</div></div></div>)}</div>}</CardContent></Card>
    </div>
  </>;
}