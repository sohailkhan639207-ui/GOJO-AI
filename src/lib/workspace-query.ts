import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { getWorkspaceSnapshot } from "@/lib/workspace.functions";
import { WORKSPACE_QUERY_KEY } from "@/hooks/use-workspace-action";

export const workspaceQueryOptions = queryOptions({
  queryKey: WORKSPACE_QUERY_KEY,
  queryFn: () => getWorkspaceSnapshot(),
  staleTime: 15_000,
});

export function useWorkspace() {
  return useSuspenseQuery(workspaceQueryOptions).data;
}