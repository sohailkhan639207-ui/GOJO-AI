import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Clapperboard, Save, Upload, Eye } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useWorkspace } from "@/lib/workspace-query";
import { createVideoProject, saveVideoProject, registerMediaAsset, submitForApproval } from "@/lib/workspace.functions";
import { useWorkspaceAction, WORKSPACE_QUERY_KEY } from "@/hooks/use-workspace-action";
import type { MediaAsset, VideoProject } from "@/lib/workspace-types";
import { DemoNotice, EmptyState, PageHeader, StatusBadge } from "@/components/workspace-ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export function VideoStudioPage() {
  const data = useWorkspace();
  const [title, setTitle] = useState("");
  const [scriptId, setScriptId] = useState("none");
  const create = useWorkspaceAction(createVideoProject, "Demo video project created. No video generated.");
  const scripts = data.scripts.filter(script => script.fact_check_status === "verified");
  return <>
    <PageHeader eyebrow="Studio / Production" title="Video Studio" description="Your storyboards and private media projects." />
    <DemoNotice>Projects are demo production records. Video generation, voiceover, rendering, and stock-media providers are not connected.</DemoNotice>
    <form className="mb-8 grid gap-4 border-y py-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] md:items-end" onSubmit={e => { e.preventDefault(); create.mutate({ title, ...(scriptId !== "none" ? { scriptId } : {}) }, { onSuccess: () => setTitle("") }); }}>
      <div className="space-y-2"><Label htmlFor="video-title">Project title</Label><Input id="video-title" required minLength={3} maxLength={240} value={title} onChange={e => setTitle(e.target.value)} /></div>
      <div className="min-w-0 space-y-2"><Label htmlFor="video-script">Verified script</Label><Select value={scriptId} onValueChange={setScriptId}><SelectTrigger id="video-script"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="none">Blank storyboard (no script)</SelectItem>{scripts.map(script => <SelectItem key={script.id} value={script.id}>{script.title}</SelectItem>)}</SelectContent></Select></div>
      <Button disabled={create.isPending}><Clapperboard />{create.isPending ? "Creating…" : "Create project"}</Button>
    </form>
    {data.videos.length === 0 ? <EmptyState title="No video projects yet" description="Create a storyboard or start with a verified script." /> : <div className="grid gap-4 lg:grid-cols-2">{data.videos.map(video => <article key={video.id} className="min-w-0 rounded-lg border bg-card p-5"><div className="grid grid-cols-[minmax(0,1fr)_auto] gap-3"><h2 className="break-words text-xl font-semibold">{video.title}</h2><StatusBadge status={video.status} /></div><p className="mt-3 text-xs text-muted-foreground">{video.demo_mode ? "Demo production project" : "Manual project"} · {data.media.filter(asset => asset.video_project_id === video.id).length} private assets</p><p className="mt-3 break-words text-sm text-muted-foreground">{data.scripts.find(script => script.id === video.script_id)?.title ?? "Blank storyboard"}</p><Button className="mt-4" variant="outline" asChild><Link to="/editor">Open editor</Link></Button></article>)}</div>}
  </>;
}

function MediaPreview({ asset }: { asset: MediaAsset }) {
  const [url, setUrl] = useState("");
  const [pending, setPending] = useState(false);
  async function preview() {
    setPending(true);
    try {
      const result = await supabase.storage.from("gojo-media").createSignedUrl(asset.storage_path, 300);
      if (result.error) throw result.error;
      setUrl(result.data.signedUrl);
    } catch { toast.error("Private preview could not be opened. Try again."); }
    finally { setPending(false); }
  }
  return <div className="min-w-0 border-t py-4"><div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3"><div className="min-w-0"><div className="truncate text-sm">{asset.storage_path.split("/").at(-1)}</div><p className="text-xs text-muted-foreground">{asset.kind} · {((asset.size_bytes ?? 0) / 1024 / 1024).toFixed(1)} MB · Private</p></div><Button variant="outline" size="sm" onClick={() => void preview()} disabled={pending}><Eye />{pending ? "Opening…" : "Preview"}</Button></div>{url && <div className="mt-4">{asset.mime_type.startsWith("image/") ? <img src={url} alt="Uploaded project asset" className="max-h-80 w-full rounded-lg object-contain" /> : asset.mime_type.startsWith("video/") ? <video src={url} controls className="max-h-80 w-full" /> : <audio src={url} controls className="w-full" />}</div>}</div>;
}

function ProjectEditor({ video }: { video: VideoProject }) {
  const data = useWorkspace();
  const queryClient = useQueryClient();
  const [title, setTitle] = useState(video.title);
  const [storyboard, setStoryboard] = useState(JSON.stringify(video.storyboard, null, 2));
  const notes = video.edit_decision_list;
  const [editingNotes, setEditingNotes] = useState(notes && typeof notes === "object" && !Array.isArray(notes) && typeof notes["notes"] === "string" ? notes["notes"] : "");
  const [uploading, setUploading] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [fileKey, setFileKey] = useState(0);
  const save = useWorkspaceAction(saveVideoProject, "Project saved.");
  const submit = useWorkspaceAction(submitForApproval, "Human review requested. Publishing remains locked.");
  const register = useServerFn(registerMediaAsset);
  const locked = ["pending_approval", "approved", "scheduled", "published"].includes(video.status);
  const assets = data.media.filter(asset => asset.video_project_id === video.id);
  const dirty = title !== video.title || storyboard !== JSON.stringify(video.storyboard, null, 2) || editingNotes !== (notes && typeof notes === "object" && !Array.isArray(notes) && typeof notes["notes"] === "string" ? notes["notes"] : "");
  async function upload() {
    if (!file || locked || uploading) return;
    if (!/^(image|video|audio)\//.test(file.type) || file.size > 524288000 || file.size === 0) { toast.error("Choose a nonempty image, video, or audio file up to 500 MB."); return; }
    setUploading(true);
    const path = `${video.user_id}/${video.id}/${crypto.randomUUID()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
    try {
      const result = await supabase.storage.from("gojo-media").upload(path, file, { contentType: file.type, upsert: false });
      if (result.error) throw result.error;
      try { await register({ data: { videoId: video.id, storagePath: path, mimeType: file.type, sizeBytes: file.size, kind: file.type.startsWith("image/") ? "image" : file.type.startsWith("video/") ? "video" : "audio" } }); }
      catch (error) { await supabase.storage.from("gojo-media").remove([path]); throw error; }
      await queryClient.invalidateQueries({ queryKey: WORKSPACE_QUERY_KEY });
      setFile(null); setFileKey(value => value + 1); toast.success("Private media uploaded.");
    } catch { toast.error("Upload did not complete. Your project is unchanged; try again."); }
    finally { setUploading(false); }
  }
  return <div className="mt-6 space-y-6">
    <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-3"><h2 className="break-words font-display text-2xl">{video.title}</h2><StatusBadge status={video.status} /></div>
    {locked && <DemoNotice>This review candidate is locked against editing. Request changes in Approval Queue before changing it.</DemoNotice>}
    <form className="space-y-4" onSubmit={e => { e.preventDefault(); save.mutate({ videoId: video.id, title, storyboard, editingNotes, readyForPreview: false }); }}>
      <div className="space-y-2"><Label htmlFor="edit-title">Project title</Label><Input id="edit-title" required minLength={3} maxLength={240} value={title} disabled={locked} onChange={e => setTitle(e.target.value)} /></div>
      <div className="grid gap-4 lg:grid-cols-2"><div className="space-y-2"><Label htmlFor="storyboard">Storyboard (JSON or one scene per line)</Label><Textarea id="storyboard" className="min-h-52" maxLength={12000} value={storyboard} disabled={locked} onChange={e => setStoryboard(e.target.value)} /></div><div className="space-y-2"><Label htmlFor="editing-notes">Editing notes</Label><Textarea id="editing-notes" className="min-h-52" maxLength={12000} value={editingNotes} disabled={locked} onChange={e => setEditingNotes(e.target.value)} /></div></div>
      <div className="flex flex-wrap gap-3"><Button disabled={locked || uploading || save.isPending}><Save />Save draft</Button><Button type="button" variant="outline" disabled={locked || uploading || save.isPending || title.trim().length < 3} onClick={() => save.mutate({ videoId: video.id, title, storyboard, editingNotes, readyForPreview: true })}><Eye />Save for preview</Button><Button type="button" disabled={locked || dirty || uploading || save.isPending || submit.isPending || video.status !== "preview"} onClick={() => submit.mutate({ videoId: video.id })}>Request human approval</Button></div>
    </form>
    <section className="border-t pt-6"><h3 className="text-lg font-semibold">Private media</h3><div className="mt-4 flex flex-col gap-3 sm:flex-row"><Input key={fileKey} aria-label="Private media file" type="file" accept="image/*,video/*,audio/*" disabled={locked || uploading} onChange={e => setFile(e.target.files?.[0] ?? null)} /><Button variant="outline" disabled={!file || locked || uploading} onClick={() => void upload()}><Upload />{uploading ? "Uploading…" : "Upload privately"}</Button></div>{assets.length === 0 ? <p className="mt-4 text-sm text-muted-foreground">No media uploaded. This storyboard is not a rendered video.</p> : <div className="mt-4">{assets.map(asset => <MediaPreview key={asset.id} asset={asset} />)}</div>}</section>
  </div>;
}

export function EditorPage() {
  const data = useWorkspace();
  const [selectedId, setSelectedId] = useState(data.videos[0]?.id ?? "");
  const video = data.videos.find(item => item.id === selectedId);
  return <><PageHeader eyebrow="Studio / Editor" title="Project editor" description="Storyboards, editing notes, and private review media." /><DemoNotice>Manual editing only. Saving for preview does not generate or render video, and never approves publication.</DemoNotice>{data.videos.length === 0 ? <EmptyState title="No project to edit" description="Create a project in Video Studio first." action={<Button asChild><Link to="/video-studio">Video Studio</Link></Button>} /> : <><Label htmlFor="editor-project">Project</Label><Select value={selectedId} onValueChange={setSelectedId}><SelectTrigger id="editor-project" className="mt-2 max-w-xl"><SelectValue placeholder="Choose a project" /></SelectTrigger><SelectContent>{data.videos.map(item => <SelectItem key={item.id} value={item.id}>{item.title}</SelectItem>)}</SelectContent></Select>{video ? <ProjectEditor key={`${video.id}:${video.updated_at}`} video={video} /> : <p className="mt-4 text-muted-foreground">Choose a project to edit.</p>}</>}</>;
}