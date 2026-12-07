import { createFileRoute } from "@tanstack/react-router";
import { workspaceQueryOptions } from "@/lib/workspace-query";
import { pageHead } from "@/lib/page-head";
import { AgentDetailPage } from "@/components/pages/agents";

export const Route = createFileRoute("/_authenticated/agents/$agentId")({
  loader: ({ context }) => context.queryClient.ensureQueryData(workspaceQueryOptions),
  head: () => pageHead("Agent detail — GOJO AI", "Review an agent's purpose, inputs, outputs, configuration, provider state, and run history."),
  component: AgentDetailPage,
});