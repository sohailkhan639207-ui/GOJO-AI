import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { CalendarDays, CheckCheck, MessageSquare, ShieldCheck } from "lucide-react";
import { useWorkspace } from "@/lib/workspace-query";
import { addApprovalComment, decideApproval, schedulePublishing, attemptPublishing } from "@/lib/workspace.functions";
import { useWorkspaceAction } from "@/hooks/use-workspace-action";
import { getPublishingGate } from "@/lib/workflow";
import { formatDate, platformLabel, type Approval } from "@/lib/workspace-types";
import { DemoNotice, EmptyState, PageHeader, StatusBadge } from "@/components/workspace-ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

function ApprovalReview({ approval }: { approval: Approval }) {
  const data = useWorkspace();
  const video = data.videos.find(item => item.id === approval.video_project_id);
  const [comment, setComment] = useState("");
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const decision = useWorkspaceAction(decideApproval, "Human decision recorded.");
  const addComment = useWorkspaceAction(addApprovalComment, "Review comment saved.");
  const comments = data.comments.filter(item => item.approval_id === approval.id);
  const canDecide = approval.status === "pending";
  return <article className="min-w-0 rounded-lg border bg-card p-5">
    <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-3"><h2 className="break-words text-xl font-semibold">{video?.title ?? "Unavailable project"}</h2><StatusBadge status={approval.status} /></div>
    <p className="mt-3 text-xs text-muted-foreground">Requested {formatDate(approval.created_at)} · Decision {formatDate(approval.decided_at)}</p>
    <Button className="mt-3" size="sm" variant="outline" asChild><Link to="/editor"><ShieldCheck />Inspect project and media</Link></Button>
    {video?.demo_mode && <p className="mt-3 text-xs text-warning">Demo production record — no generated video is implied.</p>}
    <form className="mt-5 space-y-3" onSubmit={e => { e.preventDefault(); addComment.mutate({ approvalId: approval.id, body: comment }, { onSuccess: () => setComment("") }); }}>
      <Label htmlFor={`comment-${approval.id}`}>Review comment</Label><Textarea id={`comment-${approval.id}`} value={comment} minLength={2} maxLength={4000} onChange={e => setComment(e.target.value)} />
      <div className="flex flex-wrap gap-2"><Button size="sm" variant="outline" disabled={addComment.isPending || decision.isPending || comment.trim().length < 2}><MessageSquare />Add comment</Button>{canDecide && <><Button size="sm" type="button" disabled={decision.isPending || !video} onClick={() => { setConfirmed(false); setConfirmOpen(true); }}><CheckCheck />Approve</Button><Button size="sm" type="button" variant="outline" disabled={decision.isPending || comment.trim().length < 3} onClick={() => decision.mutate({ approvalId: approval.id, decision: "changes_requested", comment })}>Request changes</Button><Button size="sm" type="button" variant="destructive" disabled={decision.isPending || comment.trim().length < 3} onClick={() => decision.mutate({ approvalId: approval.id, decision: "rejected", comment })}>Reject</Button></>}</div>
    </form>
    {comments.length > 0 && <div className="mt-5 space-y-3 border-t pt-4">{comments.map(item => <div key={item.id}><p className="whitespace-pre-wrap break-words text-sm">{item.body}</p><p className="mt-1 text-xs text-muted-foreground">{formatDate(item.created_at)}</p></div>)}</div>}
    <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}><DialogContent><DialogHeader><DialogTitle>Record human approval</DialogTitle><DialogDescription className="break-words">{video?.title}. This records your approval for this exact project; it does not post anything.</DialogDescription></DialogHeader><div className="flex items-start gap-3"><Checkbox id={`confirm-${approval.id}`} checked={confirmed} onCheckedChange={value => setConfirmed(value === true)} /><Label htmlFor={`confirm-${approval.id}`} className="leading-6">I have inspected this project and explicitly approve this content.</Label></div><Button disabled={!confirmed || decision.isPending} onClick={() => decision.mutate({ approvalId: approval.id, decision: "approved", comment }, { onSuccess: () => setConfirmOpen(false) })}>{decision.isPending ? "Recording…" : "Confirm approval"}</Button></DialogContent></Dialog>
  </article>;
}

export function ApprovalsPage() {
  const data = useWorkspace();
  const [filter, setFilter] = useState("all");
  const approvals = data.approvals.filter(item => filter === "all" || item.status === filter);
  return <><PageHeader eyebrow="Control / Human review" title="Approval Queue" description="Explicit human decisions and a preserved review trail." /><DemoNotice>Publishing is blocked without approval for the exact project and a connected official target account. No automatic approval or posting is enabled.</DemoNotice><Select value={filter} onValueChange={setFilter}><SelectTrigger aria-label="Filter approvals" className="mb-6 max-w-xs"><SelectValue /></SelectTrigger><SelectContent>{["all", "pending", "approved", "changes_requested", "rejected"].map(value => <SelectItem key={value} value={value}>{value.replaceAll("_", " ")}</SelectItem>)}</SelectContent></Select>{approvals.length === 0 ? <EmptyState title="No reviews in this view" description="Save a project for preview in Editor, then request human approval." action={<Button asChild variant="outline"><Link to="/editor">Open editor</Link></Button>} /> : <div className="space-y-5">{approvals.map(approval => <ApprovalReview key={approval.id} approval={approval} />)}</div>}</>;
}

export function CalendarPage() {
  const data = useWorkspace();
  const [videoId, setVideoId] = useState("");
  const [socialAccountId, setSocialAccountId] = useState("");
  const [time, setTime] = useState("");
  const schedule = useWorkspaceAction(schedulePublishing, "Schedule recorded. No social post was sent.");
  const attempt = useWorkspaceAction(attemptPublishing);
  const approvedVideos = data.videos.filter(video => data.approvals.some(approval => approval.video_project_id === video.id && approval.status === "approved"));
  const approval = data.approvals.find(item => item.video_project_id === videoId);
  const account = data.socialAccounts.find(item => item.id === socialAccountId);
  const gate = getPublishingGate({ approvalStatus: approval?.status === "approved" ? "approved" : "pending", approvalMatchesProject: approval?.video_project_id === videoId, socialStatus: account?.status === "connected" ? "connected" : "disconnected" });
  const timestamp = time ? new Date(time).getTime() : NaN;
  return <>
    <PageHeader eyebrow="Control / Scheduling" title="Publishing Calendar" description="Approved content, planned dates, and connection status." />
    <DemoNotice>Calendar entries are plans, not posts. Disconnected accounts cannot publish. Official publishing adapters are not implemented; no job runs automatically.</DemoNotice>
    <form className="mb-8 space-y-4 border-y py-6" onSubmit={e => { e.preventDefault(); if (!gate.canSchedule || !account || !Number.isFinite(timestamp) || timestamp <= Date.now()) { toast.error("Select an approved project, target account, and future time."); return; } schedule.mutate({ videoId, socialAccountId, scheduledFor: new Date(timestamp).toISOString() }); }}>
      <div className="grid gap-4 lg:grid-cols-3"><div className="min-w-0 space-y-2"><Label htmlFor="schedule-video">Approved project</Label><Select value={videoId} onValueChange={setVideoId}><SelectTrigger id="schedule-video"><SelectValue placeholder="Choose approved content" /></SelectTrigger><SelectContent>{approvedVideos.map(video => <SelectItem key={video.id} value={video.id}>{video.title}</SelectItem>)}</SelectContent></Select></div><div className="min-w-0 space-y-2"><Label htmlFor="schedule-account">Target account</Label><Select value={socialAccountId} onValueChange={setSocialAccountId}><SelectTrigger id="schedule-account"><SelectValue placeholder="Choose account" /></SelectTrigger><SelectContent>{data.socialAccounts.map(item => <SelectItem key={item.id} value={item.id}>{platformLabel(item.platform)} · {item.status}</SelectItem>)}</SelectContent></Select></div><div className="min-w-0 space-y-2"><Label htmlFor="schedule-time">Date and time (your local time)</Label><Input id="schedule-time" type="datetime-local" required value={time} onChange={e => setTime(e.target.value)} /></div></div>
      <p className="text-xs text-warning">{gate.reason ?? "Approval and account gates satisfied. Live publishing still requires an implemented official adapter."}</p>
      <Button disabled={schedule.isPending || !gate.canSchedule || !account || !Number.isFinite(timestamp) || timestamp <= Date.now()}><CalendarDays />{schedule.isPending ? "Saving…" : "Record schedule only"}</Button>
    </form>
    {data.publishingJobs.length === 0 ? <EmptyState title="No scheduled content" description="Only explicitly approved projects can receive calendar entries." /> : <div className="space-y-4">{data.publishingJobs.map(job => {
      const jobApproval = data.approvals.find(item => item.id === job.approval_id);
      const jobAccount = data.socialAccounts.find(item => item.id === job.social_account_id);
      const jobGate = getPublishingGate({ approvalStatus: jobApproval?.status === "approved" ? "approved" : "pending", approvalMatchesProject: jobApproval?.video_project_id === job.video_project_id, socialStatus: jobAccount?.status === "connected" ? "connected" : "disconnected" });
      return <article key={job.id} className="min-w-0 rounded-lg border bg-card p-5"><div className="grid grid-cols-[minmax(0,1fr)_auto] gap-3"><h2 className="break-words text-lg font-semibold">{data.videos.find(video => video.id === job.video_project_id)?.title ?? "Unavailable project"}</h2><StatusBadge status={job.status} /></div><p className="mt-3 text-sm text-muted-foreground">{formatDate(job.scheduled_for)} · {platformLabel(jobAccount?.platform ?? "unknown")}</p><p className="mt-2 text-xs text-warning">{jobGate.reason ?? "Official adapter required; no upload has been attempted."}</p>{job.error_message && <p className="mt-2 break-words text-xs text-destructive">{job.error_message}</p>}<Button className="mt-4" variant="outline" size="sm" disabled={attempt.isPending || !jobGate.canPublish} onClick={() => attempt.mutate({ jobId: job.id }, { onSuccess: result => toast.info(result.status === "not_configured" ? "Official account credentials are required. Nothing was posted." : "Publishing adapter is not implemented. Nothing was posted.") })}>Check publishing readiness</Button></article>;
    })}</div>}
  </>;
}

export function AnalyticsPage() {
  const data = useWorkspace();
  return <><PageHeader eyebrow="Control / Analytics" title="Analytics" description="Recorded platform snapshots, never simulated performance." /><DemoNotice>No live analytics importer is configured. Agent demo validations and planned schedules are not social performance.</DemoNotice>{data.analytics.length === 0 ? <EmptyState title="No verified platform metrics" description="An official account connection and analytics importer are required. No views, reach, or engagement are fabricated." action={<Button variant="outline" asChild><Link to="/integrations">View integrations</Link></Button>} /> : <div className="space-y-4">{data.analytics.map(snapshot => <article key={snapshot.id} className="min-w-0 rounded-lg border bg-card p-5"><h2 className="break-words text-lg font-semibold">Recorded source: {snapshot.source}</h2><p className="mt-2 text-xs text-muted-foreground">{formatDate(snapshot.captured_at)}</p><pre className="mt-4 overflow-auto whitespace-pre-wrap break-words text-sm">{JSON.stringify(snapshot.metrics, null, 2)}</pre></article>)}</div>}</>;
}