import { createFileRoute } from "@tanstack/react-router";
import { workspaceQueryOptions } from "@/lib/workspace-query";
import { pageHead } from "@/lib/page-head";
import { ApprovalsPage } from "@/components/pages/publishing";

export const Route = createFileRoute("/_authenticated/approvals")({
  loader: ({ context }) => context.queryClient.ensureQueryData(workspaceQueryOptions),
  head: () => pageHead("Approval Queue — GOJO AI", "Approve, request changes, reject, comment, and preserve a complete review audit trail."),
  component: ApprovalsPage,
});