import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";

export const WORKSPACE_QUERY_KEY = ["gojo-workspace"] as const;

export function useWorkspaceAction<TOutput, TInput>(
  action: (options: { data: TInput }) => Promise<TOutput>,
  successMessage?: string,
) {
  const execute = useServerFn(action);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: TInput) => execute({ data }),
    onSuccess: async (result) => {
      if (successMessage) toast.success(successMessage);
      await queryClient.invalidateQueries({ queryKey: WORKSPACE_QUERY_KEY });
      return result;
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : "The action could not be completed.");
    },
  });
}