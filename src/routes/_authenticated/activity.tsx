import { createFileRoute } from "@tanstack/react-router";
import { workspaceQueryOptions } from "@/lib/workspace-query";
import { pageHead } from "@/lib/page-head";
import { ActivityPage } from "@/components/pages/system";

export const Route = createFileRoute("/_authenticated/activity")({
  loader: ({ context }) => context.queryClient.ensureQueryData(workspaceQueryOptions),
  head: () => pageHead("Activity Logs — GOJO AI", "Audit agent runs, approval decisions, comments, workflow events, and publishing blocks."),
  component: ActivityPage,
});