import { createFileRoute } from "@tanstack/react-router";
import { workspaceQueryOptions } from "@/lib/workspace-query";
import { pageHead } from "@/lib/page-head";
import { ScriptsPage } from "@/components/pages/creation";

export const Route = createFileRoute("/_authenticated/scripts")({
  loader: ({ context }) => context.queryClient.ensureQueryData(workspaceQueryOptions),
  head: () => pageHead("Scripts & Hooks — GOJO AI", "Write scripts, manage hook options, and record human fact-check decisions."),
  component: ScriptsPage,
});