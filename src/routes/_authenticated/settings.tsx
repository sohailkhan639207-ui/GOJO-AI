import { createFileRoute } from "@tanstack/react-router";
import { workspaceQueryOptions } from "@/lib/workspace-query";
import { pageHead } from "@/lib/page-head";
import { SettingsPage } from "@/components/pages/system";

export const Route = createFileRoute("/_authenticated/settings")({
  loader: ({ context }) => context.queryClient.ensureQueryData(workspaceQueryOptions),
  head: () => pageHead("Settings — GOJO AI", "Manage your profile, free-first provider preferences, costs, and install guidance."),
  component: SettingsPage,
});