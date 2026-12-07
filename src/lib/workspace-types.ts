import type { Database } from "@/integrations/supabase/types";

type Row<T extends keyof Database["public"]["Tables"]> = Database["public"]["Tables"][T]["Row"];

export type Profile = Row<"profiles">;
export type Department = Row<"departments">;
export type Agent = Row<"agents">;
export type AgentRun = Row<"agent_runs">;
export type Topic = Row<"topics">;
export type CompetitorProfile = Row<"competitor_profiles">;
export type Script = Row<"scripts">;
export type Hook = Row<"hooks">;
export type VideoProject = Row<"video_projects">;
export type MediaAsset = Row<"media_assets">;
export type Approval = Row<"approvals">;
export type ApprovalComment = Row<"approval_comments">;
export type SocialAccount = Row<"social_accounts">;
export type Integration = Row<"integrations">;
export type AnalyticsSnapshot = Row<"analytics_snapshots">;
export type WorkflowRun = Row<"workflow_runs">;
export type PublishingJob = Row<"publishing_jobs">;
export type ActivityLog = Row<"activity_logs">;
export type GitHubAgentTask = Row<"github_agent_tasks">;

export const SOCIAL_PLATFORMS = ["youtube", "instagram", "facebook", "tiktok", "linkedin", "x"] as const;
export const AI_PROVIDERS = ["gemini", "openrouter", "openai"] as const;

export function platformLabel(platform: string): string {
  const labels: Record<string, string> = {
    youtube: "YouTube",
    instagram: "Instagram",
    facebook: "Facebook",
    tiktok: "TikTok",
    linkedin: "LinkedIn",
    x: "X",
  };
  return labels[platform] ?? platform;
}

export function formatDate(value: string | null | undefined): string {
  if (!value) return "Not set";
  return new Intl.DateTimeFormat("en", { dateStyle: "medium", timeStyle: "short" }).format(new Date(value));
}

export function formatStatus(value: string): string {
  return value.replaceAll("_", " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}