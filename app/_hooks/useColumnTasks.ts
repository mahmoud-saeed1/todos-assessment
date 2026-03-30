"use client";

/*~~~~~~~~$ Imports $~~~~~~~~*/
import { useInfiniteQuery } from "@tanstack/react-query";
import { getNextTasksPage, TASKS_PAGE_SIZE } from "@/handlers/task.handlers";
import { tasksService } from "@/services/tasks.service";
import type { TTaskColumn } from "@/types/task.types";
import { tasksQueryKeys } from "./queryKeys";

/*~~~~~~~~$ Hook $~~~~~~~~*/
export function useColumnTasks(column: TTaskColumn, searchTerm: string) {
  return useInfiniteQuery({
    queryKey: tasksQueryKeys.column(column, searchTerm),
    initialPageParam: 1,
    queryFn: ({ pageParam }) =>
      tasksService.getTasksPage({
        column,
        searchTerm,
        page: pageParam,
        limit: TASKS_PAGE_SIZE,
      }),
    getNextPageParam: (lastPage) => getNextTasksPage(lastPage),
    staleTime: 30_000,
    gcTime: 5 * 60_000,
  });
}
