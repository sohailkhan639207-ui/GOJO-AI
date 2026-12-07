import { createFileRoute } from "@tanstack/react-router";
import { workspaceQueryOptions } from "@/lib/workspace-query";
import { pageHead } from "@/lib/page-head";
import { CompetitorsPage } from "@/components/pages/creation";

export const Route = createFileRoute("/_authenticated/competitors")({
  loader: ({ context }) => context.queryClient.ensureQueryData(workspaceQueryOptions),
  head: () => pageHead("Competitors — GOJO AI", "Track verified competitor profiles and keep performance evidence separate from demo mode."),
  component: CompetitorsPage,
});