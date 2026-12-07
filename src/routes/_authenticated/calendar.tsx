import { createFileRoute } from "@tanstack/react-router";
import { workspaceQueryOptions } from "@/lib/workspace-query";
import { pageHead } from "@/lib/page-head";
import { CalendarPage } from "@/components/pages/publishing";

export const Route = createFileRoute("/_authenticated/calendar")({
  loader: ({ context }) => context.queryClient.ensureQueryData(workspaceQueryOptions),
  head: () => pageHead("Publishing Calendar — GOJO AI", "Schedule explicitly approved videos and inspect disconnected publishing adapters."),
  component: CalendarPage,
});