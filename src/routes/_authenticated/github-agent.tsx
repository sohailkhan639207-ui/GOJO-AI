import { createFileRoute } from "@tanstack/react-router";
import { githubAgentQueryOptions } from "@/lib/github-agent-query";
import { pageHead } from "@/lib/page-head";
import { GitHubAgentPage } from "@/components/pages/github-agent";

export const Route = createFileRoute("/_authenticated/github-agent")({
  loader: ({ context }) => context.queryClient.ensureQueryData(githubAgentQueryOptions),
  head: () => pageHead("GitHub Agent — GOJO AI", "Demo-first repository task intake, code review guidance, refactor suggestions, and explicit quality-gate status."),
  component: GitHubAgentPage,
});