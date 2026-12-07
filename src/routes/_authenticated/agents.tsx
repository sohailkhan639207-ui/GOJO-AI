import { createFileRoute } from "@tanstack/react-router";
import { workspaceQueryOptions } from "@/lib/workspace-query";
import { pageHead } from "@/lib/page-head";
import { AgentsPage } from "@/components/pages/agents";

export const Route = createFileRoute("/_authenticated/agents")({
  loader: ({ context }) => context.queryClient.ensureQueryData(workspaceQueryOptions),
  head: () => pageHead("30 Agents — GOJO AI", "Inspect, configure, enable, and demo-test GOJO AI's exact 30-agent registry."),
  component: AgentsPage,
});