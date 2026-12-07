import { createFileRoute } from "@tanstack/react-router";
import { workspaceQueryOptions } from "@/lib/workspace-query";
import { pageHead } from "@/lib/page-head";
import { AnalyticsPage } from "@/components/pages/publishing";

export const Route = createFileRoute("/_authenticated/analytics")({
  loader: ({ context }) => context.queryClient.ensureQueryData(workspaceQueryOptions),
  head: () => pageHead("Analytics — GOJO AI", "Review verified platform analytics snapshots without invented performance metrics."),
  component: AnalyticsPage,
});