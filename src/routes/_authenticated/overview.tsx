import { createFileRoute } from "@tanstack/react-router";
import { workspaceQueryOptions } from "@/lib/workspace-query";
import { pageHead } from "@/lib/page-head";
import { OverviewPage } from "@/components/pages/overview";

export const Route = createFileRoute("/_authenticated/overview")({
  loader: ({ context }) => context.queryClient.ensureQueryData(workspaceQueryOptions),
  head: () => pageHead("Overview — GOJO AI", "Your live social production pipeline, agent fleet, approvals, costs, and recent activity."),
  component: OverviewPage,
});