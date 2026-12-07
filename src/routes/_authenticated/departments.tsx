import { createFileRoute } from "@tanstack/react-router";
import { workspaceQueryOptions } from "@/lib/workspace-query";
import { pageHead } from "@/lib/page-head";
import { DepartmentsPage } from "@/components/pages/agents";

export const Route = createFileRoute("/_authenticated/departments")({
  loader: ({ context }) => context.queryClient.ensureQueryData(workspaceQueryOptions),
  head: () => pageHead("Departments — GOJO AI", "Explore the six departments that organize GOJO AI's 30 specialized agents."),
  component: DepartmentsPage,
});