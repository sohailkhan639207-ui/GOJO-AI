import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { PIPELINE_STAGES, stageIndex } from "@/lib/workflow";

const idSchema = z.string().uuid();
const providerSchema = z.enum(["gemini", "openrouter", "openai", "youtube", "instagram", "facebook", "tiktok", "linkedin", "x"]);
const platformSchema = z.enum(["youtube", "instagram", "facebook", "tiktok", "linkedin", "x"]);

export const getWorkspaceSnapshot = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const db = context.supabase;
    const [
      profile,
      departments,
      agents,
      agentRuns,
      topics,
      competitors,
      scripts,
      hooks,
      videos,
      media,
      approvals,
      comments,
      socialAccounts,
      publishingJobs,
      analytics,
      integrations,
      workflows,
      activity,
    ] = await Promise.all([
      db.from("profiles").select("*").eq("id", context.userId).maybeSingle(),
      db.from("departments").select("*").order("sort_order").limit(6),
      db.from("agents").select("*").order("name").limit(30),
      db.from("agent_runs").select("*").order("created_at", { ascending: false }).limit(100),
      db.from("topics").select("*").order("created_at", { ascending: false }).limit(100),
      db.from("competitor_profiles").select("*").order("created_at", { ascending: false }).limit(100),
      db.from("scripts").select("*").order("created_at", { ascending: false }).limit(100),
      db.from("hooks").select("*").order("created_at", { ascending: false }).limit(200),
      db.from("video_projects").select("*").order("created_at", { ascending: false }).limit(100),
      db.from("media_assets").select("*").order("created_at", { ascending: false }).limit(100),
      db.from("approvals").select("*").order("created_at", { ascending: false }).limit(100),
      db.from("approval_comments").select("*").order("created_at", { ascending: false }).limit(200),
      db.from("social_accounts").select("*").order("platform").limit(6),
      db.from("publishing_jobs").select("*").order("scheduled_for", { ascending: true }).limit(100),
      db.from("analytics_snapshots").select("*").order("captured_at", { ascending: false }).limit(100),
      db.from("integrations").select("*").order("display_name").limit(20),
      db.from("workflow_runs").select("*").order("created_at", { ascending: false }).limit(30),
      db.from("activity_logs").select("*").order("created_at", { ascending: false }).limit(150),
    ]);

    const results = [profile, departments, agents, agentRuns, topics, competitors, scripts, hooks, videos, media, approvals, comments, socialAccounts, publishingJobs, analytics, integrations, workflows, activity];
    const failed = results.find((result) => result.error);
    if (failed?.error) throw new Error(`Your workspace could not load: ${failed.error.message}. Your records are unchanged; try again.`);
    if (!profile.data || departments.data?.length !== 6 || agents.data?.length !== 30) {
      throw new Error("Your account workspace is incomplete. Try again; if this persists, the owner needs to repair account initialization in Lovable Cloud. Your account remains signed in and your records are unchanged.");
    }

    return {
      profile: profile.data,
      departments: departments.data ?? [],
      agents: agents.data ?? [],
      agentRuns: agentRuns.data ?? [],
      topics: topics.data ?? [],
      competitors: competitors.data ?? [],
      scripts: scripts.data ?? [],
      hooks: hooks.data ?? [],
      videos: videos.data ?? [],
      media: media.data ?? [],
      approvals: approvals.data ?? [],
      comments: comments.data ?? [],
      socialAccounts: socialAccounts.data ?? [],
      publishingJobs: publishingJobs.data ?? [],
      analytics: analytics.data ?? [],
      integrations: integrations.data ?? [],
      workflows: workflows.data ?? [],
      activity: activity.data ?? [],
    };
  });

export const runAgentTest = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ agentId: idSchema, input: z.string().trim().min(3).max(2000) }))
  .handler(async ({ data, context }) => {
    const { data: agent, error } = await context.supabase
      .from("agents")
      .select("id,name,slug,enabled,provider_required")
      .eq("id", data.agentId)
      .single();
    if (error || !agent) throw new Error("Agent not found.");
    if (!agent.enabled) throw new Error("Enable this agent before running it.");

    const serviceUrl = process.env["GOJO_ADK_SERVICE_URL"]?.replace(/\\/+$/, "");
    if (!serviceUrl) {
      return {
        run: null,
        providerStatus: "not_configured" as const,
        message: "GOJO_ADK_SERVICE_URL is not configured on the website server. No AI request was sent and no run was recorded.",
      };
    }

    const request = getRequest();
    const authorization = request?.headers.get("authorization");
    if (!authorization?.startsWith("Bearer ")) {
      throw new Error("Your signed-in session could not be forwarded to the ADK service. Please sign in again.");
    }

    const startedAt = new Date().toISOString();
    let response: Response;
    try {
      response = await fetch(`${serviceUrl}/v1/run`, {
        method: "POST",
        headers: { Authorization: authorization, "Content-Type": "application/json" },
        body: JSON.stringify({ agent_slug: agent.slug, brief: data.input, evidence: "" }),
        signal: AbortSignal.timeout(70000),
      });
    } catch {
      return { run: null, providerStatus: "unreachable" as const, message: "The GOJO ADK service could not be reached. No result was recorded." };
    }

    const result = await response.json().catch(() => null) as
      | { status?: string; output?: string; message?: string; external_provider_called?: boolean }
      | null;
    if (!response.ok || !result) {
      return { run: null, providerStatus: "failed" as const, message: "The GOJO ADK service returned an invalid response. No run was recorded." };
    }
    if (result.status !== "completed" || !result.output) {
      return {
        run: null,
        providerStatus: result.status ?? "failed",
        message: result.message ?? "The selected agent is not configured for a live task. No output was fabricated.",
      };
    }

    const completedAt = new Date().toISOString();
    const { data: run, error: runError } = await context.supabase.from("agent_runs").insert({
      user_id: context.userId,
      agent_id: agent.id,
      mode: "live",
      status: "completed",
      input: { text: data.input },
      output: { kind: "adk_text_draft", text: result.output, externalProviderCalled: result.external_provider_called === true },
      started_at: startedAt,
      completed_at: completedAt,
    }).select("*").single();
    if (runError) throw new Error("The AI draft was generated but could not be saved to your workspace.");
    return { run, providerStatus: "connected" as const, message: "Real ADK text draft generated. It still requires human review." };
  });

export const setAgentEnabled = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ agentId: idSchema, enabled: z.boolean() }))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.from("agents").update({ enabled: data.enabled, status: data.enabled ? "idle" : "disabled" }).eq("id", data.agentId);
    if (error) throw new Error(error.message);
    await context.supabase.from("activity_logs").insert({ user_id: context.userId, actor_id: context.userId, action: data.enabled ? "agent.enabled" : "agent.disabled", entity_type: "agents", entity_id: data.agentId });
    return { enabled: data.enabled };
  });

export const saveAgentConfig = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ agentId: idSchema, model: z.string().trim().max(120).optional(), temperature: z.number().min(0).max(1), instructions: z.string().trim().max(1200).optional() }))
  .handler(async ({ data, context }) => {
    const { data: agent, error: readError } = await context.supabase.from("agents").select("config").eq("id", data.agentId).single();
    if (readError) throw new Error(readError.message);
    const previous = agent.config && typeof agent.config === "object" && !Array.isArray(agent.config) ? agent.config : {};
    const config = { ...previous, mode: "adk", model: data.model ?? "", temperature: data.temperature, instructions: data.instructions ?? "" };
    const { error } = await context.supabase.from("agents").update({ config }).eq("id", data.agentId);
    if (error) throw new Error(error.message);
    await context.supabase.from("activity_logs").insert({ user_id: context.userId, actor_id: context.userId, action: "agent.configuration_saved", entity_type: "agents", entity_id: data.agentId, metadata: { mode: "demo" } });
    return { saved: true };
  });

export const createTopic = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ title: z.string().trim().min(3).max(240), source: z.string().trim().max(120).default("manual") }))
  .handler(async ({ data, context }) => {
    const { data: topic, error } = await context.supabase.from("topics").insert({ user_id: context.userId, title: data.title, source: data.source }).select("*").single();
    if (error) throw new Error(error.message);
    return topic;
  });

export const updateTopicStatus = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ topicId: idSchema, status: z.enum(["discovered", "shortlisted", "rejected", "used"]) }))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.from("topics").update({ status: data.status }).eq("id", data.topicId);
    if (error) throw new Error(error.message);
    return { saved: true };
  });

export const createCompetitor = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ platform: platformSchema, handle: z.string().trim().min(2).max(120), profileUrl: z.union([z.string().url(), z.literal("")]).optional() }))
  .handler(async ({ data, context }) => {
    const { data: competitor, error } = await context.supabase.from("competitor_profiles").insert({ user_id: context.userId, platform: data.platform, handle: data.handle, profile_url: data.profileUrl || null }).select("*").single();
    if (error) throw new Error(error.message);
    return competitor;
  });

export const createScript = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ title: z.string().trim().min(3).max(240), body: z.string().trim().min(20).max(30000), topicId: idSchema.optional(), hooks: z.array(z.string().trim().min(3).max(500)).max(5).default([]) }))
  .handler(async ({ data, context }) => {
    const { data: script, error } = await context.supabase.from("scripts").insert({ user_id: context.userId, title: data.title, body: data.body, topic_id: data.topicId ?? null }).select("*").single();
    if (error) throw new Error(error.message);
    if (data.hooks.length) {
      const { error: hookError } = await context.supabase.from("hooks").insert(data.hooks.map((text) => ({ user_id: context.userId, script_id: script.id, text })));
      if (hookError) throw new Error(hookError.message);
    }
    return script;
  });

export const setScriptFactCheck = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ scriptId: idSchema, status: z.enum(["needs_review", "verified"]), notes: z.string().trim().min(3).max(4000) }))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.from("scripts").update({ fact_check_status: data.status, fact_check_notes: data.notes, status: data.status === "verified" ? "ready" : "fact_check" }).eq("id", data.scriptId);
    if (error) throw new Error(error.message);
    await context.supabase.from("activity_logs").insert({ user_id: context.userId, actor_id: context.userId, action: `script.fact_check_${data.status}`, entity_type: "scripts", entity_id: data.scriptId });
    return { saved: true };
  });

export const createVideoProject = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ title: z.string().trim().min(3).max(240), scriptId: idSchema.optional() }))
  .handler(async ({ data, context }) => {
    if (data.scriptId) {
      const { data: script, error } = await context.supabase.from("scripts").select("fact_check_status").eq("id", data.scriptId).single();
      if (error) throw new Error(error.message);
      if (script.fact_check_status !== "verified") throw new Error("Review and verify the script fact check before creating its video project.");
    }
    const { data: video, error } = await context.supabase.from("video_projects").insert({ user_id: context.userId, title: data.title, script_id: data.scriptId ?? null, demo_mode: false }).select("*").single();
    if (error) throw new Error(error.message);
    return video;
  });

export const saveVideoProject = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ videoId: idSchema, title: z.string().trim().min(3).max(240), storyboard: z.string().trim().max(12000), editingNotes: z.string().trim().max(12000), readyForPreview: z.boolean().default(false) }))
  .handler(async ({ data, context }) => {
    let storyboard: Array<{ note: string }> = [];
    let editDecisionList: Record<string, string> = {};
    try {
      const parsed = data.storyboard ? JSON.parse(data.storyboard) : [];
      if (!Array.isArray(parsed)) throw new Error();
      storyboard = parsed;
    } catch {
      if (data.storyboard) storyboard = data.storyboard.split("\n").filter(Boolean).map((note) => ({ note }));
    }
    editDecisionList = { notes: data.editingNotes };
    const { error } = await context.supabase.from("video_projects").update({ title: data.title, storyboard, edit_decision_list: editDecisionList, status: "editing" }).eq("id", data.videoId);
    if (error) throw new Error(error.message);
    return { saved: true };
  });

export const registerMediaAsset = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ videoId: idSchema, storagePath: z.string().trim().min(3).max(1000), kind: z.enum(["video", "image", "audio", "caption", "thumbnail"]), mimeType: z.string().trim().max(160), sizeBytes: z.number().int().nonnegative() }))
  .handler(async ({ data, context }) => {
    if (!data.storagePath.startsWith(`${context.userId}/${data.videoId}/`)) throw new Error("Media must be stored in this user's project folder.");
    const { data: asset, error } = await context.supabase.from("media_assets").insert({ user_id: context.userId, video_project_id: data.videoId, storage_path: data.storagePath, kind: data.kind, mime_type: data.mimeType, size_bytes: data.sizeBytes }).select("*").single();
    if (error) throw new Error(error.message);
    return asset;
  });

export const submitForApproval = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ videoId: idSchema }))
  .handler(async ({ data, context }) => {
    const { data: video, error: readError } = await context.supabase.from("video_projects").select("status").eq("id", data.videoId).single();
    if (readError) throw new Error(readError.message);
    const { data: renderedAssets, error: assetError } = await context.supabase.from("media_assets").select("id,mime_type,size_bytes,metadata").eq("video_project_id", data.videoId).eq("kind", "video");
    if (assetError) throw new Error(assetError.message);
    const hasVerifiedShort = (renderedAssets ?? []).some((asset) => {
      const metadata = asset.metadata && typeof asset.metadata === "object" && !Array.isArray(asset.metadata) ? asset.metadata : {};
      return asset.mime_type === "video/mp4" && (asset.size_bytes ?? 0) > 0 && metadata["render_verified"] === true && metadata["aspect_ratio"] === "9:16" && typeof metadata["duration_seconds"] === "number" && metadata["duration_seconds"] > 0 && metadata["duration_seconds"] <= 180;
    });
    if (!hasVerifiedShort) throw new Error("Approval blocked: a real, verified 9:16 Shorts MP4 (maximum 180 seconds) must be rendered by the production worker first.");
    if (video.status !== "preview") throw new Error("A verified render must be moved to Preview before requesting approval.");
    const { data: approval, error } = await context.supabase.from("approvals").upsert({ user_id: context.userId, video_project_id: data.videoId, status: "pending", decided_at: null }, { onConflict: "video_project_id" }).select("*").single();
    if (error) throw new Error(error.message);
    const { error: updateError } = await context.supabase.from("video_projects").update({ status: "pending_approval" }).eq("id", data.videoId);
    if (updateError) throw new Error(updateError.message);
    return approval;
  });

export const decideApproval = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ approvalId: idSchema, decision: z.enum(["approved", "changes_requested", "rejected"]), comment: z.string().trim().max(4000).default("") }))
  .handler(async ({ data, context }) => {
    if (data.decision !== "approved" && data.comment.length < 3) throw new Error("Add a comment explaining requested changes or rejection.");
    const { data: approval, error: readError } = await context.supabase.from("approvals").select("video_project_id").eq("id", data.approvalId).single();
    if (readError) throw new Error(readError.message);
    const { error } = await context.supabase.from("approvals").update({ status: data.decision, decided_at: new Date().toISOString() }).eq("id", data.approvalId);
    if (error) throw new Error(error.message);
    if (data.comment) {
      const { error: commentError } = await context.supabase.from("approval_comments").insert({ user_id: context.userId, approval_id: data.approvalId, body: data.comment });
      if (commentError) throw new Error(commentError.message);
    }
    const { error: videoError } = await context.supabase.from("video_projects").update({ status: data.decision }).eq("id", approval.video_project_id);
    if (videoError) throw new Error(videoError.message);
    return { decision: data.decision };
  });

export const addApprovalComment = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ approvalId: idSchema, body: z.string().trim().min(2).max(4000) }))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.from("approval_comments").insert({ user_id: context.userId, approval_id: data.approvalId, body: data.body });
    if (error) throw new Error(error.message);
    return { saved: true };
  });

export const schedulePublishing = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ videoId: idSchema, socialAccountId: idSchema, scheduledFor: z.string().datetime() }))
  .handler(async ({ data, context }) => {
    if (new Date(data.scheduledFor).getTime() <= Date.now()) throw new Error("Choose a future publishing time.");
    const { data: approval, error: approvalError } = await context.supabase.from("approvals").select("id,status").eq("video_project_id", data.videoId).eq("status", "approved").single();
    if (approvalError || !approval) throw new Error("Publishing blocked: explicit approval is required for this video project.");
    const { data: account, error: accountError } = await context.supabase.from("social_accounts").select("id,status").eq("id", data.socialAccountId).single();
    if (accountError) throw new Error(accountError.message);
    const { data: job, error } = await context.supabase.from("publishing_jobs").insert({ user_id: context.userId, video_project_id: data.videoId, approval_id: approval.id, social_account_id: data.socialAccountId, scheduled_for: data.scheduledFor, status: "scheduled", idempotency_key: crypto.randomUUID() }).select("*").single();
    if (error) throw new Error(error.message);
    const { error: videoError } = await context.supabase.from("video_projects").update({ status: "scheduled", scheduled_for: data.scheduledFor }).eq("id", data.videoId);
    if (videoError) throw new Error(videoError.message);
    return { job, publishReady: account.status === "connected" };
  });

export const attemptPublishing = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ jobId: idSchema }))
  .handler(async ({ data, context }) => {
    const { data: job, error } = await context.supabase.from("publishing_jobs").select("*, social_accounts(platform,status), approvals(status)").eq("id", data.jobId).single();
    if (error) throw new Error(error.message);
    const approval = Array.isArray(job.approvals) ? job.approvals[0] : job.approvals;
    const account = Array.isArray(job.social_accounts) ? job.social_accounts[0] : job.social_accounts;
    if (approval?.status !== "approved") throw new Error("Publishing blocked: explicit approval is required.");
    const platform = account?.platform;
    const credentialName = platform ? `GOJO_${platform.toUpperCase()}_ACCESS_TOKEN` : "GOJO_SOCIAL_ACCESS_TOKEN";
    if (account?.status !== "connected" || !process.env[credentialName]) {
      await context.supabase.from("activity_logs").insert({ user_id: context.userId, actor_id: context.userId, action: "publishing.not_configured", entity_type: "publishing_jobs", entity_id: data.jobId, level: "warning", metadata: { reason: "Official platform connection and server credential required" } });
      return { status: "not_configured", uploaded: false };
    }
    return { status: "adapter_not_implemented", uploaded: false };
  });

export const checkProviderHealth = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ provider: providerSchema }))
  .handler(async ({ data, context }) => {
    const credentialNames: Record<string, string[]> = {
      gemini: ["GEMINI_API_KEY"], openrouter: ["OPENROUTER_API_KEY"], openai: ["OPENAI_API_KEY"],
      youtube: ["GOJO_YOUTUBE_CLIENT_ID", "GOJO_YOUTUBE_CLIENT_SECRET"],
      instagram: ["GOJO_INSTAGRAM_CLIENT_ID", "GOJO_INSTAGRAM_CLIENT_SECRET"],
      facebook: ["GOJO_FACEBOOK_CLIENT_ID", "GOJO_FACEBOOK_CLIENT_SECRET"],
      tiktok: ["GOJO_TIKTOK_CLIENT_ID", "GOJO_TIKTOK_CLIENT_SECRET"],
      linkedin: ["GOJO_LINKEDIN_CLIENT_ID", "GOJO_LINKEDIN_CLIENT_SECRET"],
      x: ["GOJO_X_CLIENT_ID", "GOJO_X_CLIENT_SECRET"],
    };
    const configured = (credentialNames[data.provider] ?? []).every((name) => Boolean(process.env[name]));
    await context.supabase.from("integrations").update({ credential_configured: configured, status: configured ? "configured" : "not_configured", last_health_check_at: new Date().toISOString() }).eq("provider", data.provider);
    return { provider: data.provider, status: configured ? "configured" : "not_configured", liveExecution: false };
  });

export const saveProviderSettings = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ provider: providerSchema, model: z.string().trim().max(160).default(""), freeFirst: z.boolean() }))
  .handler(async ({ data, context }) => {
    const { data: integration, error: readError } = await context.supabase.from("integrations").select("config").eq("provider", data.provider).single();
    if (readError) throw new Error(readError.message);
    const previous = integration.config && typeof integration.config === "object" && !Array.isArray(integration.config) ? integration.config : {};
    const { error } = await context.supabase.from("integrations").update({ config: { ...previous, model: data.model, freeFirst: data.freeFirst } }).eq("provider", data.provider);
    if (error) throw new Error(error.message);
    return { saved: true };
  });

export const connectSocialAccount = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ socialAccountId: idSchema }))
  .handler(async ({ data, context }) => {
    const { data: account, error } = await context.supabase.from("social_accounts").select("platform").eq("id", data.socialAccountId).single();
    if (error) throw new Error(error.message);
    const prefix = `GOJO_${account.platform.toUpperCase()}`;
    const configured = Boolean(process.env[`${prefix}_CLIENT_ID`] && process.env[`${prefix}_CLIENT_SECRET`]);
    return { status: configured ? "adapter_not_implemented" : "not_configured", connected: false };
  });

export const updateProfile = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ displayName: z.string().trim().min(2).max(100), jobTitle: z.string().trim().max(120).default("") }))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.from("profiles").update({ display_name: data.displayName, job_title: data.jobTitle || null }).eq("id", context.userId);
    if (error) throw new Error(error.message);
    return { saved: true };
  });

export const createDemoWorkflow = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ topicTitle: z.string().trim().min(3).max(240) }))
  .handler(async ({ data, context }) => {
    const { data: topic, error: topicError } = await context.supabase.from("topics").insert({ user_id: context.userId, title: data.topicTitle, source: "manual_demo_workflow" }).select("*").single();
    if (topicError) throw new Error(topicError.message);
    const stages = PIPELINE_STAGES.map((stage, index) => ({ id: stage.id, status: index === 0 ? "current" : "pending", externalProviderCalled: false }));
    const { data: workflow, error } = await context.supabase.from("workflow_runs").insert({ user_id: context.userId, topic_id: topic.id, mode: "demo", status: "running", current_stage: "research", stages }).select("*").single();
    if (error) throw new Error(error.message);
    return workflow;
  });

export const advanceDemoWorkflow = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ workflowId: idSchema }))
  .handler(async ({ data, context }) => {
    const { data: workflow, error } = await context.supabase.from("workflow_runs").select("*").eq("id", data.workflowId).single();
    if (error) throw new Error(error.message);
    const currentIndex = stageIndex(workflow.current_stage);
    if (currentIndex < 0 || currentIndex >= PIPELINE_STAGES.length - 1) return { status: "completed" };
    const currentStage = PIPELINE_STAGES[currentIndex];
    if (!currentStage) throw new Error("Unknown workflow stage.");
    if (currentStage.id === "human_approval") {
      if (!workflow.video_project_id) return { status: "waiting_approval" };
      const { data: approval } = await context.supabase.from("approvals").select("status").eq("video_project_id", workflow.video_project_id).maybeSingle();
      if (approval?.status !== "approved") return { status: "waiting_approval" };
    }
    if (currentStage.id === "publish" || currentStage.id === "analytics") return { status: "not_configured" };
    const nextStage = PIPELINE_STAGES[currentIndex + 1];
    if (!nextStage) return { status: "completed" };
    const stages = PIPELINE_STAGES.map((stage, index) => ({ id: stage.id, status: index <= currentIndex ? "completed" : index === currentIndex + 1 ? "current" : "pending", externalProviderCalled: false }));
    const status = nextStage.id === "human_approval" ? "waiting_approval" : "running";
    const { error: updateError } = await context.supabase.from("workflow_runs").update({ current_stage: nextStage.id, stages, status }).eq("id", data.workflowId);
    if (updateError) throw new Error(updateError.message);
    return { status, currentStage: nextStage.id };
  });