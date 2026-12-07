export const PIPELINE_STAGES = [
  { id: "research", label: "Research", description: "Collect source-backed topic candidates." },
  { id: "topic_shortlist", label: "Topic shortlist", description: "Select a topic for production." },
  { id: "competitor_insights", label: "Competitor insights", description: "Review verified competitor evidence." },
  { id: "script_hooks", label: "Script & hooks", description: "Prepare an editable script and hook options." },
  { id: "fact_check", label: "Fact check", description: "Review claims and supporting sources." },
  { id: "storyboard_video", label: "Storyboard & video", description: "Prepare scenes and media assets." },
  { id: "editing", label: "Editing", description: "Refine the edit, captions, sound, and cover." },
  { id: "preview", label: "Preview", description: "Inspect the final review candidate." },
  { id: "human_approval", label: "Human approval", description: "Require an explicit Approve decision." },
  { id: "schedule", label: "Schedule", description: "Choose a platform and publishing time." },
  { id: "publish", label: "Publish", description: "Use an official connected platform adapter." },
  { id: "analytics", label: "Analytics", description: "Import verified platform metrics." },
] as const;

export type PipelineStageId = (typeof PIPELINE_STAGES)[number]["id"];
export type ApprovalDecision = "pending" | "approved" | "changes_requested" | "rejected";
export type SocialConnectionStatus = "disconnected" | "pending" | "connected" | "error";

export interface PublishingGateInput {
  approvalStatus: ApprovalDecision | null;
  approvalMatchesProject: boolean;
  socialStatus: SocialConnectionStatus;
}

export interface PublishingGateResult {
  canSchedule: boolean;
  canPublish: boolean;
  reason: string | null;
}

/** Shared client/server rule. The database trigger independently enforces the same gate. */
export function getPublishingGate(input: PublishingGateInput): PublishingGateResult {
  const approved = input.approvalStatus === "approved" && input.approvalMatchesProject;
  if (!approved) {
    return {
      canSchedule: false,
      canPublish: false,
      reason: "Explicit approval for this exact video project is required.",
    };
  }
  if (input.socialStatus !== "connected") {
    return {
      canSchedule: true,
      canPublish: false,
      reason: "Approved for scheduling. Connect an official social account before publishing.",
    };
  }
  return { canSchedule: true, canPublish: true, reason: null };
}

export function stageIndex(stage: string): number {
  return PIPELINE_STAGES.findIndex((item) => item.id === stage);
}