import { useState, type FormEvent } from "react";
import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Link } from "@tanstack/react-router";
import { CheckCircle2, Code2, ExternalLink, Github, GitPullRequest, LockKeyhole, MessageSquareText, RefreshCw, Send, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { listGitHubRepositories, runGitHubAgentDemo } from "@/lib/github-agent.functions";
import { GITHUB_AGENT_QUERY_KEY, githubAgentQueryOptions } from "@/lib/github-agent-query";
import { DEMO_GITHUB_REPOSITORIES, type GitHubQualityGate, type GitHubReviewFinding } from "@/lib/github-agent";
import { formatDate } from "@/lib/workspace-types";
import { DemoNotice, EmptyState, MetricCard, PageHeader, StatusBadge } from "@/components/workspace-ui";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

interface LiveRepository {
  fullName: string;
  private: boolean;
  defaultBranch: string;
  url: string;
}

function asArray<T>(value: unknown): T[] {
  return Array.isArray(value) ? value as T[] : [];
}

export function GitHubAgentPage() {
  const { data } = useSuspenseQuery(githubAgentQueryOptions);
  const queryClient = useQueryClient();
  const executeDemo = useServerFn(runGitHubAgentDemo);
  const executeRepositoryList = useServerFn(listGitHubRepositories);
  const [repositoryName, setRepositoryName] = useState<string>(DEMO_GITHUB_REPOSITORIES[0].fullName);
  const [task, setTask] = useState("");
  const [activeTaskId, setActiveTaskId] = useState<string | null>(null);
  const [liveRepositories, setLiveRepositories] = useState<LiveRepository[]>([]);

  const run = useMutation({
    mutationFn: (input: { repositoryName: string; task: string }) => executeDemo({ data: input }),
    onSuccess: async (savedTask) => {
      setTask("");
      setActiveTaskId(savedTask.id);
      toast.success("Demo review saved. No repository was read or changed.");
      await queryClient.invalidateQueries({ queryKey: GITHUB_AGENT_QUERY_KEY });
    },
    onError: (error) => toast.error(error instanceof Error ? error.message : "The demo task could not be saved."),
  });
  const checkConnection = useMutation({
    mutationFn: () => executeRepositoryList(),
    onSuccess: (result) => {
      if (result.status === "not_configured") {
        toast.info("GitHub is not connected. Demo mode remains active; no credentials were requested.");
        return;
      }
      setLiveRepositories(result.repositories);
      if (result.repositories[0]) setRepositoryName(result.repositories[0].fullName);
      toast.success(`${result.repositories.length} GitHub repositories loaded read-only.`);
    },
    onError: (error) => toast.error(error instanceof Error ? error.message : "GitHub could not be reached."),
  });

  const activeTask = data.tasks.find((item) => item.id === activeTaskId) ?? data.tasks[0];
  const findings = activeTask ? asArray<GitHubReviewFinding>(activeTask.review_findings) : [];
  const suggestions = activeTask ? asArray<string>(activeTask.refactor_suggestions) : [];
  const gates = activeTask ? asArray<GitHubQualityGate>(activeTask.quality_gates) : [];
  const connected = liveRepositories.length > 0;

  function submitTask(event: FormEvent) {
    event.preventDefault();
    if (task.trim().length < 8) return;
    run.mutate({ repositoryName, task });
  }

  return <>
    <PageHeader eyebrow="Engineering / Separate copilot" title="GitHub Agent" description="Task intake, repository selection, review guidance, refactoring ideas, and explicit quality gates—inside GOJO AI, not in the 30-agent production registry." />
    <DemoNotice>Demo assistant only until GitHub and an AI provider are configured. Sample repositories and findings are illustrative; no source is read, no live AI review is claimed, and all repository write actions are unavailable.</DemoNotice>

    <div className="grid gap-4 sm:grid-cols-3">
      <MetricCard label="GitHub connection" value={connected ? "Read-only" : "Demo"} note={connected ? "Repository list loaded; writes locked" : data.connection === "credential_present" ? "Credential present; verification required" : "Disconnected; sample data only"} icon={<Github className="size-5" />} />
      <MetricCard label="Saved tasks" value={data.tasks.length} note="Private demo task history" icon={<MessageSquareText className="size-5" />} />
      <MetricCard label="Repository writes" value="Locked" note="No pushes, commits, edits, or pull requests" icon={<LockKeyhole className="size-5" />} />
    </div>

    <div className="mt-6 grid items-start gap-6 xl:grid-cols-[minmax(0,1.25fr)_minmax(300px,.75fr)]">
      <div className="min-w-0 space-y-6">
        <Card className="panel-premium">
          <CardHeader><CardTitle className="flex items-center gap-2 font-display text-2xl"><MessageSquareText className="size-5 text-primary" /> AI chat & task intake</CardTitle></CardHeader>
          <CardContent>
            <form className="space-y-4" onSubmit={submitTask}>
              <div className="space-y-2">
                <Label htmlFor="github-repository">Repository</Label>
                <Select value={repositoryName} onValueChange={setRepositoryName}>
                  <SelectTrigger id="github-repository"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {liveRepositories.map((repository) => <SelectItem key={repository.fullName} value={repository.fullName}>{repository.fullName} · {repository.private ? "private" : "public"}</SelectItem>)}
                    {DEMO_GITHUB_REPOSITORIES.map((repository) => <SelectItem key={repository.fullName} value={repository.fullName}>{repository.fullName} · sample</SelectItem>)}
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground">{connected ? "Live repository names are available read-only. Reviews below remain demo until source and AI adapters are configured." : "Sample entries are not real repository data and do not imply a GitHub connection."}</p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="github-task">What should GitHub Agent inspect?</Label>
                <Textarea id="github-task" required minLength={8} maxLength={4000} className="min-h-32" value={task} onChange={(event) => setTask(event.target.value)} placeholder="Example: Review the approval boundary and suggest a safer refactor." />
              </div>
              <Button disabled={run.isPending || task.trim().length < 8}><Send />{run.isPending ? "Recording…" : "Run demo task"}</Button>
            </form>
            {activeTask && <div className="mt-6 rounded-xl border border-primary/20 bg-primary/5 p-4"><div className="flex flex-wrap items-center gap-2"><StatusBadge status="demo" /><span className="break-all text-xs text-muted-foreground">{activeTask.repository_name}</span></div><p className="mt-3 whitespace-pre-wrap break-words text-sm leading-6">{activeTask.response}</p><p className="mt-3 text-xs text-muted-foreground">{formatDate(activeTask.created_at)}</p></div>}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2 font-display text-2xl"><GitPullRequest className="size-5 text-primary" /> Code review</CardTitle></CardHeader>
          <CardContent>{!activeTask ? <p className="text-sm text-muted-foreground">Run a demo task to see clearly labeled review guidance.</p> : <div className="space-y-3">{findings.map((finding) => <article key={finding.title} className="rounded-xl border p-4"><div className="flex flex-wrap items-center justify-between gap-2"><h3 className="text-sm font-semibold">{finding.title}</h3><StatusBadge status={finding.severity === "demo" ? "demo" : "needs_review"} /></div><p className="mt-2 text-xs leading-5 text-muted-foreground">{finding.detail}</p></article>)}</div>}</CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2 font-display text-2xl"><Code2 className="size-5 text-primary" /> Refactor suggestions</CardTitle></CardHeader>
          <CardContent>{suggestions.length === 0 ? <p className="text-sm text-muted-foreground">No suggestions yet. Demo suggestions are general guidance, not repository-specific edits.</p> : <ul className="space-y-3">{suggestions.map((suggestion) => <li key={suggestion} className="flex gap-3 text-sm leading-6 text-muted-foreground"><CheckCircle2 className="mt-1 size-4 shrink-0 text-primary" /><span>{suggestion}</span></li>)}</ul>}</CardContent>
        </Card>
      </div>

      <div className="min-w-0 space-y-6">
        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2 font-display text-2xl"><ShieldCheck className="size-5 text-primary" /> Quality gates</CardTitle></CardHeader>
          <CardContent>{gates.length === 0 ? <p className="text-sm text-muted-foreground">No task results yet. External checks remain Not run, never assumed passed.</p> : <div className="space-y-4">{gates.map((gate) => <div key={gate.name} className="border-b pb-4 last:border-0 last:pb-0"><div className="flex flex-wrap items-center justify-between gap-2"><span className="text-xs font-semibold">{gate.name}</span><StatusBadge status={gate.status} /></div><p className="mt-2 text-xs leading-5 text-muted-foreground">{gate.detail}</p></div>)}</div>}</CardContent>
        </Card>

        <Card className="border-primary/20">
          <CardHeader><CardTitle className="font-display text-2xl">Owner setup</CardTitle></CardHeader>
          <CardContent className="space-y-4 text-sm leading-6 text-muted-foreground">
            <p>Authorize the Lovable GitHub connector for read-only repository access. Never paste a token into this page or chat.</p>
            <Button variant="outline" asChild><a href="https://lovable.dev/connectors/github/connect?workspace=30608d331b0d1d80426a" target="_blank" rel="noopener noreferrer">Open GitHub connection <ExternalLink /></a></Button>
            <Button className="w-full" variant="outline" disabled={checkConnection.isPending} onClick={() => checkConnection.mutate()}><RefreshCw className={checkConnection.isPending ? "animate-spin" : ""} />{checkConnection.isPending ? "Checking…" : "Check GitHub connection"}</Button>
            <p className="text-xs">Live code review also needs an approved AI provider. Configure optional provider credentials through Project Settings → Secrets; free-first mode remains enabled.</p>
            <Button variant="ghost" size="sm" asChild><Link to="/integrations">Review provider requirements</Link></Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="font-display text-2xl">Task history</CardTitle></CardHeader>
          <CardContent>{data.tasks.length === 0 ? <EmptyState title="No GitHub tasks" description="Your private demo task history will appear here." /> : <div className="space-y-2">{data.tasks.map((item) => <button key={item.id} type="button" onClick={() => setActiveTaskId(item.id)} className="w-full rounded-lg border p-3 text-left hover:bg-accent"><span className="block break-words text-xs font-medium">{item.prompt}</span><span className="mt-1 block break-all text-[10px] text-muted-foreground">{item.repository_name} · Demo</span></button>)}</div>}</CardContent>
        </Card>

        <div className="flex gap-3 rounded-xl border p-4 text-xs leading-5 text-muted-foreground"><LockKeyhole className="mt-0.5 size-4 shrink-0 text-primary" /><p>Write operations are not implemented. Any future commit, push, pull request, or repository edit requires a separate explicit owner approval.</p></div>
      </div>
    </div>
  </>;
}