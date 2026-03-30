"use client";

/*~~~~~~~~$ Imports $~~~~~~~~*/
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { buildUserFriendlyError } from "@/handlers/error.handlers";
import { tasksService } from "@/services/tasks.service";
import { useBoardStore } from "@/stores/board.store";
import type { TUpdateTaskMutationVariables } from "@/types/mutation.types";
import { tasksQueryKeys } from "./queryKeys";

/*~~~~~~~~$ Hook $~~~~~~~~*/
export function useUpdateTask() {
  const queryClient = useQueryClient();
  const showToast = useBoardStore((state) => state.showToast);

  return useMutation({
    mutationFn: ({ taskId, payload }: TUpdateTaskMutationVariables) =>
      tasksService.updateTask(taskId, payload),
    onSuccess: () => {
      showToast("Task updated", "success");
      queryClient.invalidateQueries({ queryKey: tasksQueryKeys.all });
    },
    onError: (error) => {
      const userError = buildUserFriendlyError(error);
      showToast(`${userError.title} ${userError.description}`, "error");
    },
  });
}
