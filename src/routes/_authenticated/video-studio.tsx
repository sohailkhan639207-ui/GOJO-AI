import { createFileRoute } from "@tanstack/react-router";
import { workspaceQueryOptions } from "@/lib/workspace-query";
import { pageHead } from "@/lib/page-head";
import { VideoStudioPage } from "@/components/pages/studio";

export const Route = createFileRoute("/_authenticated/video-studio")({
  loader: ({ context }) => context.queryClient.ensureQueryData(workspaceQueryOptions),
  head: () => pageHead("Video Studio — GOJO AI", "Create video projects from verified scripts and inspect honest production states."),
  component: VideoStudioPage,
});