import { queryOptions } from "@tanstack/react-query";
import { getGitHubAgentSnapshot } from "@/lib/github-agent.functions";

export const GITHUB_AGENT_QUERY_KEY = ["gojo-github-agent"] as const;

export const githubAgentQueryOptions = queryOptions({
  queryKey: GITHUB_AGENT_QUERY_KEY,
  queryFn: () => getGitHubAgentSnapshot(),
  staleTime: 15_000,
});