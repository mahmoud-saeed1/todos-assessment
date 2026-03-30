"use client";

/*~~~~~~~~$ Imports $~~~~~~~~*/
import {
  type InfiniteData,
  type QueryKey,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import { buildUserFriendlyError } from "@/handlers/error.handlers";
import type { ITask, ITaskPageResponse } from "@/interfaces/task.interface";
import { tasksService } from "@/services/tasks.service";
import { useBoardStore } from "@/stores/board.store";
import type { TReorderTaskMutationVariables } from "@/types/mutation.types";
import { TASK_COLUMNS, type TTaskColumn } from "@/types/task.types";
import { tasksQueryKeys } from "./queryKeys";

/*~~~~~~~~$ Types $~~~~~~~~*/
type TColumnQueryData = InfiniteData<ITaskPageResponse>;

interface IColumnQueryMeta {
  column: TTaskColumn;
  searchTerm: string;
}

interface IMoveMutationContext {
  previousColumnQueries: Array<[QueryKey, TColumnQueryData | undefined]>;
}

/*~~~~~~~~$ Helpers $~~~~~~~~*/
function parseColumnQueryKey(queryKey: QueryKey): IColumnQueryMeta | null {
  if (!Array.isArray(queryKey) || queryKey.length < 4) {
    return null;
  }

  const maybeColumn = queryKey[2];
  const maybeSearchTerm = queryKey[3];

  if (
    typeof maybeColumn !== "string" ||
    !TASK_COLUMNS.includes(maybeColumn as TTaskColumn)
  ) {
    return null;
  }

  return {
    column: maybeColumn as TTaskColumn,
    searchTerm: typeof maybeSearchTerm === "string" ? maybeSearchTerm : "",
  };
}

function matchesSearch(task: ITask, searchTerm: string): boolean {
  const normalizedSearch = searchTerm.trim().toLowerCase();

  if (!normalizedSearch) {
    return true;
  }

  return (
    task.title.toLowerCase().includes(normalizedSearch) ||
    task.description.toLowerCase().includes(normalizedSearch)
  );
}

function clampIndex(index: number, maxLength: number): number {
  if (!Number.isFinite(index)) {
    return maxLength;
  }

  const normalizedIndex = Math.trunc(index);
  return Math.max(0, Math.min(maxLength, normalizedIndex));
}

function rebuildLoadedPages(
  data: TColumnQueryData,
  nextItems: ITask[],
): TColumnQueryData {
  let cursor = 0;

  const nextPages = data.pages.map((page) => {
    const visibleItemsCount = page.items.length;
    const pageItems = nextItems.slice(cursor, cursor + visibleItemsCount);
    cursor += visibleItemsCount;

    return {
      ...page,
      items: pageItems,
    };
  });

  const visibleItemsBefore = data.pages.reduce(
    (total, page) => total + page.items.length,
    0,
  );
  const totalCountBefore = data.pages[0]?.totalCount ?? visibleItemsBefore;
  const totalCountDelta = nextItems.length - visibleItemsBefore;
  const nextTotalCount = Math.max(0, totalCountBefore + totalCountDelta);

  return {
    ...data,
    pages: nextPages.map((page) => ({
      ...page,
      totalCount: nextTotalCount,
    })),
  };
}

/*~~~~~~~~$ Hook $~~~~~~~~*/
export function useMoveTask() {
  const queryClient = useQueryClient();
  const showToast = useBoardStore((state) => state.showToast);

  return useMutation({
    mutationFn: (variables: TReorderTaskMutationVariables) =>
      tasksService.reorderTask(variables),
    onMutate: async (variables): Promise<IMoveMutationContext> => {
      await queryClient.cancelQueries({ queryKey: tasksQueryKeys.columns() });

      const previousColumnQueries =
        queryClient.getQueriesData<TColumnQueryData>({
          queryKey: tasksQueryKeys.columns(),
        });

      const movingTask = previousColumnQueries
        .flatMap(([queryKey, data]) => {
          if (!data) {
            return [] as ITask[];
          }

          const queryMeta = parseColumnQueryKey(queryKey);

          if (!queryMeta || queryMeta.column !== variables.sourceColumn) {
            return [] as ITask[];
          }

          return data.pages.flatMap((page) => page.items);
        })
        .find((task) => task.id === variables.taskId);

      if (!movingTask) {
        return { previousColumnQueries };
      }

      const movedTask: ITask = {
        id: movingTask.id,
        title: movingTask.title,
        description: movingTask.description,
        column: variables.targetColumn,
        order: movingTask.order,
      };

      previousColumnQueries.forEach(([queryKey, data]) => {
        if (!data) {
          return;
        }

        const queryMeta = parseColumnQueryKey(queryKey);

        if (!queryMeta) {
          return;
        }

        const flatItems = data.pages.flatMap((page) => page.items);

        if (variables.sourceColumn === variables.targetColumn) {
          if (queryMeta.column !== variables.sourceColumn) {
            return;
          }

          const sourceIndex = flatItems.findIndex(
            (task) => task.id === variables.taskId,
          );

          if (sourceIndex === -1) {
            return;
          }

          const tasksWithoutMoved = flatItems.filter(
            (task) => task.id !== variables.taskId,
          );
          const insertionIndex = clampIndex(
            variables.targetIndex,
            tasksWithoutMoved.length,
          );

          const reorderedTasks = [
            ...tasksWithoutMoved.slice(0, insertionIndex),
            movedTask,
            ...tasksWithoutMoved.slice(insertionIndex),
          ];

          queryClient.setQueryData(
            queryKey,
            rebuildLoadedPages(data, reorderedTasks),
          );

          return;
        }

        if (queryMeta.column === variables.sourceColumn) {
          const sourceItems = flatItems.filter(
            (task) => task.id !== variables.taskId,
          );

          if (sourceItems.length !== flatItems.length) {
            queryClient.setQueryData(
              queryKey,
              rebuildLoadedPages(data, sourceItems),
            );
          }

          return;
        }

        if (queryMeta.column === variables.targetColumn) {
          const targetItemsWithoutMoved = flatItems.filter(
            (task) => task.id !== variables.taskId,
          );

          if (!matchesSearch(movedTask, queryMeta.searchTerm)) {
            queryClient.setQueryData(
              queryKey,
              rebuildLoadedPages(data, targetItemsWithoutMoved),
            );
            return;
          }

          const insertionIndex = clampIndex(
            variables.targetIndex,
            targetItemsWithoutMoved.length,
          );

          const targetItems = [
            ...targetItemsWithoutMoved.slice(0, insertionIndex),
            movedTask,
            ...targetItemsWithoutMoved.slice(insertionIndex),
          ];

          queryClient.setQueryData(
            queryKey,
            rebuildLoadedPages(data, targetItems),
          );
        }
      });

      return { previousColumnQueries };
    },
    onSuccess: () => {
      showToast("Task moved", "success");
    },
    onError: (error, _variables, context) => {
      context?.previousColumnQueries.forEach(([queryKey, data]) => {
        queryClient.setQueryData(queryKey, data);
      });

      const userError = buildUserFriendlyError(error);
      showToast(`${userError.title} ${userError.description}`, "error");
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: tasksQueryKeys.all });
    },
  });
}
