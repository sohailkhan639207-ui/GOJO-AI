import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { buildDemoGitHubReview, isValidGitHubRepositoryName } from "@/lib/github-agent";

const repositorySchema = z.string().trim().min(3).max(200).refine(isValidGitHubRepositoryName, "Use the owner/repository format.");

export const getGitHubAgentSnapshot = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data: tasks, error } = await context.supabase
      .from("github_agent_tasks")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(50);
    if (error) throw new Error(error.message);
    const credentialPresent = Boolean(process.env["GITHUB_API_KEY"] && process.env["LOVABLE_API_KEY"]);
    return { tasks: tasks ?? [], connection: credentialPresent ? "credential_present" as const : "not_configured" as const };
  });

export const runGitHubAgentDemo = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ repositoryName: repositorySchema, task: z.string().trim().min(8).max(4000) }))
  .handler(async ({ data, context }) => {
    const result = buildDemoGitHubReview(data.repositoryName, data.task);
    const { data: task, error } = await context.supabase
      .from("github_agent_tasks")
      .insert({
        user_id: context.userId,
        repository_name: data.repositoryName,
        prompt: data.task,
        mode: "demo",
        status: "completed",
        response: result.response,
        review_findings: result.reviewFindings.map(({ severity, title, detail }) => ({ severity, title, detail })),
        refactor_suggestions: result.refactorSuggestions,
        quality_gates: result.qualityGates.map(({ name, status, detail }) => ({ name, status, detail })), 
      })
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    const { error: activityError } = await context.supabase.from("activity_logs").insert({
      user_id: context.userId,
      actor_id: context.userId,
      action: "github_agent.demo_review_recorded",
      entity_type: "github_agent_tasks",
      entity_id: task.id,
      metadata: { mode: "demo", repository_name: data.repositoryName, repository_read: false, repository_write: false },
    });
    if (activityError) throw new Error(activityError.message);
    return task;
  });

const gitHubRepositorySchema = z.object({
  full_name: z.string(),
  private: z.boolean(),
  default_branch: z.string(),
  html_url: z.string().url(),
});

export const listGitHubRepositories = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async () => {
    const lovableApiKey = process.env["LOVABLE_API_KEY"];
    const connectionApiKey = process.env["GITHUB_API_KEY"];
    if (!lovableApiKey || !connectionApiKey) {
      return { status: "not_configured" as const, repositories: [] };
    }

    const response = await fetch("https://connector-gateway.lovable.dev/github/user/repos?sort=updated&per_page=30", {
      headers: {
        Accept: "application/vnd.github+json",
        Authorization: `Bearer ${lovableApiKey}`,
        "X-Connection-Api-Key": connectionApiKey,
      },
    });
    if (!response.ok) {
      const errorBody = await response.text();
      throw new Error(`GitHub request failed [${response.status}]: ${errorBody.slice(0, 1000)}`);
    }
    const repositories = z.array(gitHubRepositorySchema).parse(await response.json()).map((repository) => ({
      fullName: repository.full_name,
      private: repository.private,
      defaultBranch: repository.default_branch,
      url: repository.html_url,
    }));
    return { status: "connected" as const, repositories };
  });