import { createFileRoute } from "@tanstack/react-router";
import { workspaceQueryOptions } from "@/lib/workspace-query";
import { pageHead } from "@/lib/page-head";
import { EditorPage } from "@/components/pages/studio";

export const Route = createFileRoute("/_authenticated/editor")({
  loader: ({ context }) => context.queryClient.ensureQueryData(workspaceQueryOptions),
  head: () => pageHead("Editor — GOJO AI", "Edit storyboards, upload private media, and prepare projects for human preview."),
  component: EditorPage,
});