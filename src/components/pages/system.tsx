import { useState } from "react";
import { toast } from "sonner";
import { Cable, RefreshCw, Save, Search } from "lucide-react";
import { useWorkspace } from "@/lib/workspace-query";
import { checkProviderHealth, connectSocialAccount, saveProviderSettings, updateProfile } from "@/lib/workspace.functions";
import { useWorkspaceAction } from "@/hooks/use-workspace-action";
import { AI_PROVIDERS, SOCIAL_PLATFORMS, formatDate, platformLabel, type Integration } from "@/lib/workspace-types";
import { DemoNotice, EmptyState, MetricCard, PageHeader, StatusBadge } from "@/components/workspace-ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

function ProviderSettings({ integration }: { integration: Integration }) {
  const config = integration.config;
  const [model, setModel] = useState(config && typeof config === "object" && !Array.isArray(config) && typeof config["model"] === "string" ? config["model"] : "");
  const save = useWorkspaceAction(saveProviderSettings, "Provider preference saved. Live execution remains off.");
  const health = useWorkspaceAction(checkProviderHealth);
  const provider = [...AI_PROVIDERS, ...SOCIAL_PLATFORMS].find(item => item === integration.provider);
  if (!provider) return null;
  return <article className="min-w-0 rounded-lg border bg-card p-5"><div className="grid grid-cols-[minmax(0,1fr)_auto] gap-3"><h2 className="break-words text-lg font-semibold">{integration.display_name}</h2><StatusBadge status={integration.status} /></div><p className="mt-3 text-xs text-muted-foreground">Server credential: {integration.credential_configured ? "Present, not tested against provider" : "Not configured"}</p><p className="mt-2 text-xs text-muted-foreground">Last check: {formatDate(integration.last_health_check_at)}</p><p className="mt-3 text-xs text-warning">Provider-required placeholder. Live execution is not implemented.</p>{AI_PROVIDERS.some(item => item === provider) && <form className="mt-4 space-y-3" onSubmit={e => { e.preventDefault(); save.mutate({ provider, model, freeFirst: true }); }}><Label htmlFor={`model-${provider}`}>Preferred model label</Label><Input id={`model-${provider}`} value={model} maxLength={160} onChange={e => setModel(e.target.value)} /><div className="flex items-center gap-3"><Switch checked disabled aria-label="Free-first enabled" /><span className="text-xs">Free-first · live calls disabled</span></div><Button size="sm" disabled={save.isPending}><Save />Save preference</Button></form>}<Button className="mt-4" size="sm" variant="outline" disabled={health.isPending} onClick={() => health.mutate({ provider }, { onSuccess: result => toast.info(result.status === "configured" ? "Server credential present. No live provider call or adapter is enabled." : "Server credential missing. No live provider call was made.") })}><RefreshCw />{health.isPending ? "Checking…" : "Check credential presence"}</Button></article>;
}

export function IntegrationsPage() {
  const data = useWorkspace();
  const connect = useWorkspaceAction(connectSocialAccount);
  return <><PageHeader eyebrow="System / Connections" title="Integrations" description="Optional providers and official social account connections." /><DemoNotice>No paid services are enabled. Credential presence is not a working integration; live AI, OAuth adapters, publishing, and analytics importers still need implementation.</DemoNotice><section className="mb-8"><h2 className="mb-4 font-display text-2xl">Social accounts</h2>{data.socialAccounts.length === 0 ? <EmptyState title="No social accounts" description="No account connection is available in this workspace." /> : <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{data.socialAccounts.map(account => <article key={account.id} className="min-w-0 rounded-lg border bg-card p-5"><div className="grid grid-cols-[minmax(0,1fr)_auto] gap-3"><h3 className="text-lg font-semibold">{platformLabel(account.platform)}</h3><StatusBadge status={account.status} /></div><p className="mt-3 break-words text-sm text-muted-foreground">{account.account_handle ?? "No account connected"}</p><Button className="mt-4" variant="outline" size="sm" disabled={connect.isPending} onClick={() => connect.mutate({ socialAccountId: account.id }, { onSuccess: result => toast.info(result.status === "not_configured" ? "Official OAuth credentials are required. No account was connected." : "OAuth adapter is not implemented. No account was connected.") })}><Cable />Check connection requirements</Button></article>)}</div>}</section><section className="border-t pt-6"><h2 className="mb-4 font-display text-2xl">Provider settings</h2>{data.integrations.length === 0 ? <EmptyState title="No provider settings" description="No provider is configured in your workspace." /> : <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{data.integrations.map(integration => <ProviderSettings key={integration.id} integration={integration} />)}</div>}</section></>;
}

export function SettingsPage() {
  const data = useWorkspace();
  const [displayName, setDisplayName] = useState(data.profile?.display_name ?? "");
  const [jobTitle, setJobTitle] = useState(data.profile?.job_title ?? "");
  const save = useWorkspaceAction(updateProfile, "Profile saved.");
  const cost = data.agentRuns.reduce((sum, run) => sum + run.actual_cost_usd, 0) + data.integrations.reduce((sum, item) => sum + item.actual_cost_usd, 0);
  return <><PageHeader eyebrow="System / Preferences" title="Settings" description="Your private profile, operating mode, and device installation." /><div className="grid gap-8 lg:grid-cols-2"><section><h2 className="mb-5 font-display text-2xl">Profile</h2><form className="space-y-4" onSubmit={e => { e.preventDefault(); save.mutate({ displayName, jobTitle }); }}><div className="space-y-2"><Label htmlFor="display-name">Display name</Label><Input id="display-name" required minLength={2} maxLength={100} value={displayName} onChange={e => setDisplayName(e.target.value)} /></div><div className="space-y-2"><Label htmlFor="job-title">Job title</Label><Input id="job-title" maxLength={120} value={jobTitle} onChange={e => setJobTitle(e.target.value)} /></div><Button disabled={save.isPending}><Save />{save.isPending ? "Saving…" : "Save profile"}</Button></form></section><section><h2 className="mb-5 font-display text-2xl">Usage & safety</h2><MetricCard label="Recorded provider cost" value={`$${cost.toFixed(2)}`} note="Recorded usage only; no paid calls enabled" icon={<ShieldIcon />} /><div className="mt-4"><DemoNotice>Demo-only execution. Owner-scoped records. Human-approved publishing. Free-first provider preferences.</DemoNotice></div></section></div><section className="mt-8 border-t pt-6"><h2 className="font-display text-2xl">Android installation</h2><p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">After publishing, open GOJO AI in Android Chrome and choose Install app or Add to Home screen from the browser menu. The install icon in the top bar also opens device guidance. Offline support is limited to visited pages; private records and actions require a connection.</p></section></>;
}

function ShieldIcon() { return <Cable className="size-5" />; }

export function ActivityPage() {
  const data = useWorkspace();
  const [query, setQuery] = useState("");
  const activity = data.activity.filter(item => `${item.action} ${item.entity_type}`.toLowerCase().includes(query.toLowerCase()));
  return <><PageHeader eyebrow="System / Audit" title="Activity Logs" description="Recorded agent runs, review decisions, comments, and publishing events." /><Input aria-label="Search activity" className="mb-6 max-w-md" placeholder="Search actions or records" value={query} onChange={e => setQuery(e.target.value)} />{activity.length === 0 ? <EmptyState title="No matching activity" description="Recorded workspace events will appear here. Try another search if a filter is active." /> : <div className="divide-y border-y">{activity.map(log => <article key={log.id} className="grid gap-3 py-5 sm:grid-cols-[minmax(0,1fr)_auto]"><div className="min-w-0"><h2 className="break-words text-sm font-semibold">{log.action}</h2><p className="mt-2 break-all text-xs text-muted-foreground">{log.entity_type} · {log.entity_id ?? "Workspace"}</p><details className="mt-2 text-xs text-muted-foreground"><summary className="cursor-pointer">Recorded details</summary><pre className="mt-2 whitespace-pre-wrap break-words">{JSON.stringify(log.metadata, null, 2)}</pre></details></div><div className="flex flex-wrap items-start gap-3"><StatusBadge status={log.level} /><span className="text-xs text-muted-foreground">{formatDate(log.created_at)}</span></div></article>)}</div>}</>;
}