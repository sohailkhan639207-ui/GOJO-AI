import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Plus, CheckCheck, Search } from "lucide-react";
import { useWorkspace } from "@/lib/workspace-query";
import { createTopic, updateTopicStatus, createCompetitor, createScript, setScriptFactCheck } from "@/lib/workspace.functions";
import { useWorkspaceAction } from "@/hooks/use-workspace-action";
import { SOCIAL_PLATFORMS, platformLabel, formatDate, type Script } from "@/lib/workspace-types";
import { DemoNotice, EmptyState, PageHeader, StatusBadge } from "@/components/workspace-ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export function ResearchPage() {
  const data = useWorkspace();
  const [title, setTitle] = useState("");
  const [source, setSource] = useState("manual");
  const [query, setQuery] = useState("");
  const create = useWorkspaceAction(createTopic, "Topic saved.");
  const update = useWorkspaceAction(updateTopicStatus, "Topic status saved.");
  const topics = data.topics.filter(item => item.title.toLowerCase().includes(query.toLowerCase()));
  return <>
    <PageHeader eyebrow="Creation / Research" title="Research desk" description="Your topic briefs and recorded sources." />
    <DemoNotice>No live trend, keyword, or research provider is connected. Topics below are manually entered, not AI discoveries.</DemoNotice>
    <form className="mb-8 grid gap-4 border-y py-6 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] sm:items-end" onSubmit={event => { event.preventDefault(); create.mutate({ title, source }, { onSuccess: () => setTitle("") }); }}>
      <div className="min-w-0 space-y-2"><Label htmlFor="topic-title">Topic title</Label><Input id="topic-title" required minLength={3} maxLength={240} value={title} onChange={e => setTitle(e.target.value)} /></div>
      <div className="min-w-0 space-y-2"><Label htmlFor="topic-source">Source or reference</Label><Input id="topic-source" required maxLength={120} value={source} onChange={e => setSource(e.target.value)} /></div>
      <Button disabled={create.isPending}><Plus />{create.isPending ? "Saving…" : "Add topic"}</Button>
    </form>
    <Input aria-label="Search topics" className="mb-5 max-w-md" placeholder="Search topics" value={query} onChange={e => setQuery(e.target.value)} />
    {topics.length === 0 ? <EmptyState title="No topics found" description="Add a topic brief or change your search." /> : <div className="grid gap-4 lg:grid-cols-2">{topics.map(topic => <article key={topic.id} className="min-w-0 rounded-lg border bg-card p-5">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3"><h2 className="break-words text-lg font-semibold">{topic.title}</h2><StatusBadge status={topic.status} /></div>
      <p className="mt-3 break-words text-xs text-muted-foreground">Source: {topic.source} · {formatDate(topic.created_at)}</p>
      <div className="mt-4 flex flex-wrap gap-2"><Button size="sm" variant="outline" disabled={update.isPending || topic.status === "shortlisted"} onClick={() => update.mutate({ topicId: topic.id, status: "shortlisted" })}><CheckCheck />Shortlist</Button><Button size="sm" variant="ghost" disabled={update.isPending || topic.status === "rejected"} onClick={() => update.mutate({ topicId: topic.id, status: "rejected" })}>Reject</Button><Button size="sm" asChild variant="ghost"><Link to="/scripts">Scripts & Hooks</Link></Button></div>
    </article>)}</div>}
  </>;
}

export function CompetitorsPage() {
  const data = useWorkspace();
  const [platform, setPlatform] = useState<(typeof SOCIAL_PLATFORMS)[number]>("youtube");
  const [handle, setHandle] = useState("");
  const [profileUrl, setProfileUrl] = useState("");
  const create = useWorkspaceAction(createCompetitor, "Competitor profile saved.");
  return <>
    <PageHeader eyebrow="Creation / Competitors" title="Competitor watchlist" description="Profiles and source-backed research records." />
    <DemoNotice>Adding a profile does not fetch posts or metrics. Official research integrations are required for live insights.</DemoNotice>
    <form className="mb-8 grid gap-4 border-y py-6 md:grid-cols-2" onSubmit={event => { event.preventDefault(); create.mutate({ platform, handle, profileUrl }, { onSuccess: () => { setHandle(""); setProfileUrl(""); } }); }}>
      <div className="min-w-0 space-y-2"><Label htmlFor="competitor-platform">Platform</Label><Select value={platform} onValueChange={value => { const found = SOCIAL_PLATFORMS.find(p => p === value); if (found) setPlatform(found); }}><SelectTrigger id="competitor-platform"><SelectValue /></SelectTrigger><SelectContent>{SOCIAL_PLATFORMS.map(p => <SelectItem key={p} value={p}>{platformLabel(p)}</SelectItem>)}</SelectContent></Select></div>
      <div className="space-y-2"><Label htmlFor="competitor-handle">Handle</Label><Input id="competitor-handle" required minLength={2} maxLength={120} value={handle} onChange={e => setHandle(e.target.value)} /></div>
      <div className="space-y-2"><Label htmlFor="competitor-url">Profile URL (optional)</Label><Input id="competitor-url" type="url" placeholder="https://" value={profileUrl} onChange={e => setProfileUrl(e.target.value)} /></div>
      <Button className="md:mt-auto md:justify-self-start" disabled={create.isPending}><Plus />{create.isPending ? "Saving…" : "Add profile"}</Button>
    </form>
    {data.competitors.length === 0 ? <EmptyState title="Your watchlist is empty" description="Add a real competitor profile. No invented performance data will appear." /> : <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{data.competitors.map(item => <article key={item.id} className="min-w-0 rounded-lg border bg-card p-5"><div className="text-xs text-primary">{platformLabel(item.platform)}</div><h2 className="mt-2 break-words text-lg font-semibold">{item.handle}</h2>{item.profile_url && /^https?:\/\//i.test(item.profile_url) && <a className="mt-3 inline-block text-sm text-primary underline" href={item.profile_url} target="_blank" rel="noopener noreferrer">Open profile</a>}<p className="mt-4 text-xs text-muted-foreground">Last research: {formatDate(item.last_researched_at)}</p><p className="mt-2 break-words text-sm text-muted-foreground">{item.notes ?? "No verified insights recorded."}</p></article>)}</div>}
  </>;
}

function ScriptReview({ script }: { script: Script }) {
  const [notes, setNotes] = useState(script.fact_check_notes ?? "");
  const review = useWorkspaceAction(setScriptFactCheck, "Human fact-check decision saved.");
  const id = `review-${script.id}`;
  return <form className="mt-5 space-y-3 border-t pt-4" onSubmit={e => { e.preventDefault(); review.mutate({ scriptId: script.id, status: "verified", notes }); }}>
    <Label htmlFor={id}>Human fact-check notes and sources</Label><Textarea id={id} required minLength={3} maxLength={4000} value={notes} onChange={e => setNotes(e.target.value)} placeholder="Evidence reviewed and references" />
    <div className="flex flex-wrap gap-2"><Button size="sm" disabled={review.isPending || notes.trim().length < 3}><CheckCheck />Record verified review</Button><Button size="sm" type="button" variant="outline" disabled={review.isPending || notes.trim().length < 3} onClick={() => review.mutate({ scriptId: script.id, status: "needs_review", notes })}>Needs review</Button></div>
  </form>;
}

export function ScriptsPage() {
  const data = useWorkspace();
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [topicId, setTopicId] = useState("none");
  const [hooks, setHooks] = useState("");
  const [query, setQuery] = useState("");
  const create = useWorkspaceAction(createScript, "Script and hooks saved.");
  const hookLines = hooks.split("\n").map(line => line.trim()).filter(Boolean);
  const validHooks = hookLines.length <= 5 && hookLines.every(line => line.length >= 3 && line.length <= 500);
  const scripts = data.scripts.filter(item => item.title.toLowerCase().includes(query.toLowerCase()));
  return <>
    <PageHeader eyebrow="Creation / Scripts & Hooks" title="Scripts & Hooks" description="Manual drafts, hook options, and explicit human fact checks." />
    <DemoNotice>No AI generation is active. A verified fact-check record is required before using a script in Video Studio; it is not publishing approval.</DemoNotice>
    <form className="mb-8 space-y-4 border-y py-6" onSubmit={e => { e.preventDefault(); if (!validHooks) return; create.mutate({ title, body, hooks: hookLines, ...(topicId !== "none" ? { topicId } : {}) }, { onSuccess: () => { setTitle(""); setBody(""); setHooks(""); } }); }}>
      <div className="grid gap-4 md:grid-cols-2"><div className="space-y-2"><Label htmlFor="script-title">Script title</Label><Input id="script-title" required minLength={3} maxLength={240} value={title} onChange={e => setTitle(e.target.value)} /></div><div className="min-w-0 space-y-2"><Label htmlFor="script-topic">Topic</Label><Select value={topicId} onValueChange={setTopicId}><SelectTrigger id="script-topic"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="none">No linked topic</SelectItem>{data.topics.map(topic => <SelectItem key={topic.id} value={topic.id}>{topic.title}</SelectItem>)}</SelectContent></Select></div></div>
      <div className="space-y-2"><Label htmlFor="script-body">Script body</Label><Textarea id="script-body" required minLength={20} maxLength={30000} className="min-h-40" value={body} onChange={e => setBody(e.target.value)} /></div>
      <div className="space-y-2"><Label htmlFor="script-hooks">Hook options (up to five, one per line)</Label><Textarea id="script-hooks" value={hooks} onChange={e => setHooks(e.target.value)} />{!validHooks && <p role="alert" className="text-sm text-destructive">Use at most five hooks, each between 3 and 500 characters.</p>}</div>
      <Button disabled={create.isPending || !validHooks}><Plus />{create.isPending ? "Saving…" : "Save script"}</Button>
    </form>
    <Input aria-label="Search scripts" className="mb-5 max-w-md" placeholder="Search scripts" value={query} onChange={e => setQuery(e.target.value)} />
    {scripts.length === 0 ? <EmptyState title="No scripts found" description="Write a draft or change your search." /> : <div className="space-y-5">{scripts.map(script => <article key={script.id} className="min-w-0 rounded-lg border bg-card p-5"><div className="grid grid-cols-[minmax(0,1fr)_auto] gap-3"><h2 className="break-words text-xl font-semibold">{script.title}</h2><StatusBadge status={script.fact_check_status} /></div><p className="mt-4 whitespace-pre-wrap break-words text-sm leading-6">{script.body}</p><ul className="mt-4 space-y-2">{data.hooks.filter(hook => hook.script_id === script.id).map(hook => <li key={hook.id} className="break-words border-l-2 border-primary pl-3 text-sm text-muted-foreground">{hook.text}</li>)}</ul><ScriptReview script={script} />{script.fact_check_status === "verified" && <Button className="mt-4" variant="outline" asChild><Link to="/video-studio">Open Video Studio</Link></Button>}</article>)}</div>}
  </>;
}