import { createFileRoute } from "@tanstack/react-router";
import { workspaceQueryOptions } from "@/lib/workspace-query";
import { pageHead } from "@/lib/page-head";
import { IntegrationsPage } from "@/components/pages/system";

export const Route = createFileRoute("/_authenticated/integrations")({
  loader: ({ context }) => context.queryClient.ensureQueryData(workspaceQueryOptions),
  head: () => pageHead("Integrations — GOJO AI", "Inspect AI provider requirements and six disconnected official social adapters."),
  component: IntegrationsPage,
});