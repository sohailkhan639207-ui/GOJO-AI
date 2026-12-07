import { createFileRoute } from "@tanstack/react-router";
import { workspaceQueryOptions } from "@/lib/workspace-query";
import { pageHead } from "@/lib/page-head";
import { ResearchPage } from "@/components/pages/creation";

export const Route = createFileRoute("/_authenticated/research")({
  loader: ({ context }) => context.queryClient.ensureQueryData(workspaceQueryOptions),
  head: () => pageHead("Research — GOJO AI", "Create and shortlist real topic briefs without fabricated trend or keyword data."),
  component: ResearchPage,
});