import { useState } from "react";
import { Link, useParams } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Bot, Play, Settings2 } from "lucide-react";
import { toast } from "sonner";
import { useWorkspace } from "@/lib/workspace-query";
import { runAgentTest, saveAgentConfig, setAgentEnabled } from "@/lib/workspace.functions";
import { useWorkspaceAction } from "@/hooks/use-workspace-action";
import { formatDate } from "@/lib/workspace-types";
import { DemoNotice, EmptyState, PageHeader, StatusBadge } from "@/components/workspace-ui";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";

export function AgentsPage() {
  const data = useWorkspace();
  const [query, setQuery] = useState("");
  const [department, setDepartment] = useState("all");
  const toggle = useWorkspaceAction(setAgentEnabled);
  const filtered = data.agents.filter((agent) => agent.name.toLowerCase().includes(query.toLowerCase()) && (department === "all" || agent.department_id === department));
  return <>
    <PageHeader eyebrow="Agent registry" title="Thirty specialists. One fleet." description="Every registered agent has an explicit purpose, typed inputs and outputs, a provider requirement, and a private activity history." />
    <DemoNotice />
    <div className="mb-5 flex flex-col gap-3 sm:flex-row"><Input className="max-w-md" placeholder="Search agents…" value={query} onChange={(event) => setQuery(event.target.value)} /><Select value={department} onValueChange={setDepartment}><SelectTrigger className="sm:w-64"><SelectValue placeholder="All departments" /></SelectTrigger><SelectContent><SelectItem value="all">All departments</SelectItem>{data.departments.map((item) => <SelectItem key={item.id} value={item.id}>{item.name}</SelectItem>)}</SelectContent></Select></div>
    {filtered.length === 0 ? <EmptyState title="No agents match" description="Change your search or department filter." /> : <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">{filtered.map((agent) => <Card key={agent.id} className="panel-premium"><CardContent className="p-5"><div className="flex items-start justify-between gap-4"><div className="grid size-10 place-items-center rounded-xl border border-primary/20 bg-primary/5"><Bot className="size-5 text-primary" /></div><Switch checked={agent.enabled} onCheckedChange={(enabled) => toggle.mutate({ agentId: agent.id, enabled })} aria-label={`${agent.enabled ? "Disable" : "Enable"} ${agent.name}`} /></div><div className="mt-4 flex flex-wrap items-center gap-2"><h2 className="font-display text-2xl">{agent.name}</h2><StatusBadge status={agent.enabled ? agent.status : "disabled"} /></div><p className="mt-2 line-clamp-3 min-h-16 text-xs leading-5 text-muted-foreground">{agent.purpose}</p><div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t pt-4"><span className="min-w-0 break-words text-[10px] uppercase tracking-wider text-muted-foreground">{data.departments.find((item) => item.id === agent.department_id)?.name}</span><Button asChild size="sm" variant="ghost"><Link to="/agents/$agentId" params={{ agentId: agent.id }}>Open agent <ArrowRight /></Link></Button></div></CardContent></Card>)}</div>}
  </>;
}

export function AgentDetailPage() {
  const { agentId } = useParams({ from: "/_authenticated/agents/$agentId" });
  const data = useWorkspace();
  const agent = data.agents.find((item) => item.id === agentId);
  const [testInput, setTestInput] = useState("");
  const [testEvidence, setTestEvidence] = useState("");
  const config = agent?.config && typeof agent.config === "object" && !Array.isArray(agent.config) ? agent.config : {};
  const [model, setModel] = useState(typeof config["model"] === "string" ? config["model"] : "");
  const [temperature, setTemperature] = useState(typeof config["temperature"] === "number" ? config["temperature"] : 0.2);
  const [instructions, setInstructions] = useState(typeof config["instructions"] === "string" ? config["instructions"] : "");
  const run = useWorkspaceAction(runAgentTest);
  const save = useWorkspaceAction(saveAgentConfig, "Demo configuration saved.");
  const toggle = useWorkspaceAction(setAgentEnabled);
  if (!agent) return <EmptyState title="Agent not found" description="This agent is not registered in your workspace." action={<Button asChild><Link to="/agents">Back to registry</Link></Button>} />;
  const history = data.agentRuns.filter((item) => item.agent_id === agent.id);
  return <>
    <Button asChild variant="ghost" className="mb-4 -ml-3"><Link to="/agents"><ArrowLeft /> Agent registry</Link></Button>
    <PageHeader eyebrow={data.departments.find((item) => item.id === agent.department_id)?.name ?? "Agent"} title={agent.name} description={agent.purpose} actions={<div className="flex items-center gap-3 rounded-xl border px-4 py-3"><span className="text-xs">{agent.enabled ? "Enabled" : "Disabled"}</span><Switch checked={agent.enabled} onCheckedChange={(enabled) => toggle.mutate({ agentId: agent.id, enabled })} /></div>} />
    <DemoNotice>{agent.provider_required === "none" ? "This internal agent still runs in demo validation mode. It does not call external services." : `Provider required for live operation: ${agent.provider_required}. Demo tests never call a provider.`}</DemoNotice>
    <div className="grid gap-6 xl:grid-cols-2"><Card><CardHeader><CardTitle className="font-display text-2xl">Purpose & contract</CardTitle></CardHeader><CardContent><div className="grid gap-5 sm:grid-cols-2"><div><h3 className="text-xs font-semibold text-primary">Inputs</h3><ul className="mt-3 space-y-2 text-sm text-muted-foreground">{agent.inputs.map((item) => <li key={item}>• {item}</li>)}</ul></div><div><h3 className="text-xs font-semibold text-primary">Expected outputs</h3><ul className="mt-3 space-y-2 text-sm text-muted-foreground">{agent.outputs.map((item) => <li key={item}>• {item}</li>)}</ul></div></div><div className="mt-6 border-t pt-5 space-y-3"><div><Label htmlFor="agent-test">AI task brief</Label><Textarea id="agent-test" className="mt-2" value={testInput} maxLength={2000} onChange={(event) => setTestInput(event.target.value)} placeholder="Describe the task and desired output." /></div><div><Label htmlFor="agent-evidence">Source evidence (optional)</Label><Textarea id="agent-evidence" className="mt-2" value={testEvidence} maxLength={8000} onChange={(event) => setTestEvidence(event.target.value)} placeholder="Paste source facts, transcript excerpts, URLs and dates. Without evidence, factual claims must remain unverified." /></div><p className="text-xs text-muted-foreground">Evidence is forwarded to the ADK model and saved with this private run. Without evidence, the model is instructed not to invent factual details.</p><Button className="mt-1" disabled={!agent.enabled || !testInput.trim() || run.isPending} onClick={() => run.mutate({ agentId: agent.id, input: testInput.trim(), evidence: testEvidence.trim() }, { onSuccess: (result) => { if (result.run) toast.success(result.message); else toast.info(result.message); } })}><Play />Run AI draft</Button></div></CardContent></Card>
    <Card><CardHeader><CardTitle className="flex items-center gap-2 font-display text-2xl"><Settings2 className="size-5 text-primary" /> Configuration</CardTitle></CardHeader><CardContent><form onSubmit={(event) => { event.preventDefault(); save.mutate({ agentId: agent.id, model, temperature, instructions }); }} className="space-y-4"><div className="space-y-2"><Label htmlFor="model">Preferred model label</Label><Input id="model" value={model} onChange={(event) => setModel(event.target.value)} placeholder="No provider connected" /></div><div className="space-y-2"><Label htmlFor="temperature">Temperature: {temperature.toFixed(1)}</Label><Input id="temperature" type="range" min="0" max="1" step="0.1" value={temperature} onChange={(event) => setTemperature(Number(event.target.value))} /></div><div className="space-y-2"><Label htmlFor="instructions">Instructions</Label><Textarea id="instructions" value={instructions} onChange={(event) => setInstructions(event.target.value)} maxLength={1200} placeholder="Agent-specific operating instructions" /></div><p className="text-xs text-muted-foreground">Live model credentials and model selection are managed only in the separate Python ADK host. This page never accepts API keys.</p><Button type="submit" disabled={save.isPending}>Save configuration</Button></form></CardContent></Card></div>
    <Card className="mt-6"><CardHeader><CardTitle className="font-display text-2xl">Activity history</CardTitle></CardHeader><CardContent>{history.length === 0 ? <p className="text-sm text-muted-foreground">No demo tests have been recorded for this agent.</p> : <div className="space-y-3">{history.map((item) => <div key={item.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border p-3"><div className="flex items-center gap-2"><StatusBadge status={item.status} /><span className="text-xs uppercase text-primary">{item.mode}</span></div><span className="text-xs text-muted-foreground">{formatDate(item.created_at)} · ${item.actual_cost_usd.toFixed(2)}</span></div>)}</div>}</CardContent></Card>
  </>;
}

export function DepartmentsPage() {
  const data = useWorkspace();
  return <><PageHeader eyebrow="Organization" title="Six departments" description="The production fleet is divided by responsibility, from evidence gathering to the analytics feedback loop." /><div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">{data.departments.map((department) => { const agents = data.agents.filter((agent) => agent.department_id === department.id); return <Card key={department.id} className="panel-premium"><CardHeader><div className="text-xs font-bold text-primary">0{department.sort_order}</div><CardTitle className="font-display text-2xl">{department.name}</CardTitle><p className="text-xs leading-5 text-muted-foreground">{department.description}</p></CardHeader><CardContent><div className="space-y-2">{agents.map((agent) => <Link key={agent.id} to="/agents/$agentId" params={{ agentId: agent.id }} className="flex items-center justify-between rounded-lg border px-3 py-2 text-xs hover:bg-accent"><span>{agent.name}</span><span className={agent.enabled ? "text-success" : "text-muted-foreground"}>{agent.enabled ? "Enabled" : "Disabled"}</span></Link>)}</div></CardContent></Card>; })}</div></>;
}
// Live agent tasks are forwarded server-side to the configured Python Google ADK service.
