/*~~~~~~~~$ Endpoint Map $~~~~~~~~*/
// GET    /tasks       → list tasks by column with search + pagination
// POST   /tasks       → create task
// PATCH  /tasks/:id   → update task (title, description, column, or order)
// DELETE /tasks/:id   → delete task

/*~~~~~~~~$ Imports $~~~~~~~~*/
import type { AxiosResponse } from "axios";
import {
  TASK_ORDER_STEP,
  buildTaskPageResponse,
  buildTaskQueryParams,
  normalizeDropIndex,
  parseTotalCountHeader,
  sortTasksByOrder,
} from "@/handlers/task.handlers";
import type {
  ITaskApiRecord,
  ITaskJsonServerPageResponse,
  ITask,
  ITaskPageResponse,
  ITaskPayload,
  ITaskQueryParams,
  ITaskReorderParams,
  TTaskListApiResponse,
} from "@/interfaces/task.interface";
import { apiClient } from "@/lib/axios";
import type { TTaskColumn } from "@/types/task.types";

/*~~~~~~~~$ Service $~~~~~~~~*/
export const tasksService = {
  async getTasksPage(params: ITaskQueryParams): Promise<ITaskPageResponse> {
    const response = await apiClient.get<TTaskListApiResponse>("/tasks", {
      params: buildTaskQueryParams(params),
    });

    return mapTasksPageResponse(response, params.page, params.limit);
  },

  async createTask(payload: ITaskPayload): Promise<ITask> {
    const orderedPayload =
      typeof payload.order === "number"
        ? payload
        : {
            ...payload,
            order: await getNextOrderForColumn(payload.column),
          };

    const { data } = await apiClient.post<ITaskApiRecord>(
      "/tasks",
      orderedPayload,
    );
    return mapTaskApiRecord(data);
  },

  async updateTask(
    taskId: string,
    payload: Partial<ITaskPayload>,
  ): Promise<ITask> {
    const { data } = await apiClient.patch<ITaskApiRecord>(
      `/tasks/${taskId}`,
      payload,
    );

    return mapTaskApiRecord(data);
  },

  async deleteTask(taskId: string): Promise<void> {
    await apiClient.delete(`/tasks/${taskId}`);
  },

  async reorderTask(params: ITaskReorderParams): Promise<void> {
    const sourceTasks = await getAllTasksForColumn(params.sourceColumn);
    const movingTask = sourceTasks.find(
      (task) => task.id === String(params.taskId),
    );

    if (!movingTask) {
      throw new Error("The task could not be located for reordering.");
    }

    if (params.sourceColumn === params.targetColumn) {
      const reorderedTasks = reorderTasks(
        sourceTasks,
        movingTask.id,
        params.targetIndex,
      );

      await persistColumnOrder(reorderedTasks, params.sourceColumn);
      return;
    }

    const targetTasks = await getAllTasksForColumn(params.targetColumn);

    const sourceWithoutTask = sourceTasks.filter(
      (task) => task.id !== movingTask.id,
    );

    const insertionIndex = normalizeDropIndex(
      params.targetIndex,
      targetTasks.length,
    );

    const targetWithMovedTask = [
      ...targetTasks.slice(0, insertionIndex),
      movingTask,
      ...targetTasks.slice(insertionIndex),
    ];

    await Promise.all([
      persistColumnOrder(sourceWithoutTask, params.sourceColumn),
      persistColumnOrder(targetWithMovedTask, params.targetColumn),
    ]);
  },
};

/*~~~~~~~~$ Helpers $~~~~~~~~*/
function mapTasksPageResponse(
  response: AxiosResponse<TTaskListApiResponse>,
  page: number,
  limit: number,
): ITaskPageResponse {
  const responseData = response.data;

  if (Array.isArray(responseData)) {
    const totalCountFromHeader = parseTotalCountHeader(
      response.headers["x-total-count"],
    );

    const items = sortTasksByOrder(responseData.map(mapTaskApiRecord));

    return buildTaskPageResponse(
      items,
      page,
      limit,
      totalCountFromHeader || items.length,
    );
  }

  if (isJsonServerPageResponse(responseData)) {
    return {
      items: sortTasksByOrder(responseData.data.map(mapTaskApiRecord)),
      page,
      limit,
      totalCount: responseData.items,
      nextPage: responseData.next,
    };
  }

  throw new Error("Unexpected tasks response format from API.");
}

function isJsonServerPageResponse(
  value: unknown,
): value is ITaskJsonServerPageResponse {
  return (
    typeof value === "object" &&
    value !== null &&
    "data" in value &&
    Array.isArray((value as { data: unknown }).data) &&
    "items" in value &&
    typeof (value as { items: unknown }).items === "number" &&
    "next" in value
  );
}

function mapTaskApiRecord(task: ITaskApiRecord): ITask {
  return {
    ...task,
    id: String(task.id),
    order: resolveTaskOrder(task.order, task.id),
  };
}

function resolveTaskOrder(
  maybeOrder: number | undefined,
  taskId: string | number,
): number {
  if (typeof maybeOrder === "number" && Number.isFinite(maybeOrder)) {
    return maybeOrder;
  }

  const numericTaskId = Number(taskId);

  if (Number.isFinite(numericTaskId)) {
    return numericTaskId * TASK_ORDER_STEP;
  }

  return TASK_ORDER_STEP;
}

async function getAllTasksForColumn(column: TTaskColumn): Promise<ITask[]> {
  const tasks: ITask[] = [];

  let currentPage = 1;
  let hasNextPage = true;

  while (hasNextPage) {
    const response = await apiClient.get<TTaskListApiResponse>("/tasks", {
      params: {
        _page: currentPage,
        _per_page: 200,
        _sort: "order",
        column,
      },
    });

    const responseData = response.data;

    if (Array.isArray(responseData)) {
      return sortTasksByOrder(responseData.map(mapTaskApiRecord));
    }

    if (!isJsonServerPageResponse(responseData)) {
      throw new Error("Unexpected tasks response format from API.");
    }

    tasks.push(...responseData.data.map(mapTaskApiRecord));

    if (responseData.next === null) {
      hasNextPage = false;
      continue;
    }

    currentPage = responseData.next;
  }

  return sortTasksByOrder(tasks);
}

async function getNextOrderForColumn(column: TTaskColumn): Promise<number> {
  const tasks = await getAllTasksForColumn(column);
  const highestOrderTask = tasks[tasks.length - 1];

  if (!highestOrderTask) {
    return TASK_ORDER_STEP;
  }

  return highestOrderTask.order + TASK_ORDER_STEP;
}

function reorderTasks(
  tasks: ITask[],
  taskId: string,
  targetIndex: number,
): ITask[] {
  const sourceIndex = tasks.findIndex((task) => task.id === taskId);
  const movingTask = tasks[sourceIndex];

  if (!movingTask) {
    return tasks;
  }

  const remainingTasks = tasks.filter((task) => task.id !== taskId);
  const normalizedTargetIndex = normalizeDropIndex(targetIndex, tasks.length);
  const adjustedTargetIndex =
    sourceIndex < normalizedTargetIndex
      ? normalizedTargetIndex - 1
      : normalizedTargetIndex;

  const insertionIndex = normalizeDropIndex(
    adjustedTargetIndex,
    remainingTasks.length,
  );

  return [
    ...remainingTasks.slice(0, insertionIndex),
    movingTask,
    ...remainingTasks.slice(insertionIndex),
  ];
}

async function persistColumnOrder(
  tasks: ITask[],
  column: TTaskColumn,
): Promise<void> {
  const patches = tasks
    .map((task, index) => {
      const nextOrder = (index + 1) * TASK_ORDER_STEP;
      const patchPayload: Partial<ITaskPayload> = {};

      if (task.column !== column) {
        patchPayload.column = column;
      }

      if (task.order !== nextOrder) {
        patchPayload.order = nextOrder;
      }

      return {
        taskId: task.id,
        patchPayload,
      };
    })
    .filter((patch) => Object.keys(patch.patchPayload).length > 0);

  if (patches.length === 0) {
    return;
  }

  await Promise.all(
    patches.map(({ taskId, patchPayload }) =>
      apiClient.patch(`/tasks/${taskId}`, patchPayload),
    ),
  );
}
