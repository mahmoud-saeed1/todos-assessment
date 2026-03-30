"use client";

/*~~~~~~~~$ Imports $~~~~~~~~*/
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { buildUserFriendlyError } from "@/handlers/error.handlers";
import type { ITaskPayload } from "@/interfaces/task.interface";
import { tasksService } from "@/services/tasks.service";
import { useBoardStore } from "@/stores/board.store";
import { tasksQueryKeys } from "./queryKeys";

/*~~~~~~~~$ Hook $~~~~~~~~*/
export function useCreateTask() {
  const queryClient = useQueryClient();
  const showToast = useBoardStore((state) => state.showToast);

  return useMutation({
    mutationFn: (payload: ITaskPayload) => tasksService.createTask(payload),
    onSuccess: () => {
      showToast("Task created", "success");
      queryClient.invalidateQueries({ queryKey: tasksQueryKeys.all });
    },
    onError: (error) => {
      const userError = buildUserFriendlyError(error);
      showToast(`${userError.title} ${userError.description}`, "error");
    },
  });
}
