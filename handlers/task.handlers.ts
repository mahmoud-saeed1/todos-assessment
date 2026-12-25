import type {
  ITask,
  ITaskDialogState,
  ITaskFormValues,
  ITaskPageResponse,
  ITaskQueryParams,
} from "@/interfaces/task.interface";
import type { TTaskColumn, TTaskDragPayload } from "@/types/task.types";
import { TASK_COLUMNS } from "@/types/task.types";

/*~~~~~~~~$ Task UI Labels $~~~~~~~~*/
export const COLUMN_LABELS: Record<TTaskColumn, string> = {
  backlog: "Backlog",
  in_progress: "In Progress",
  review: "Review",
  done: "Done",
};

export const COLUMN_ACCENT_COLORS: Record<TTaskColumn, string> = {
  backlog: "#4F7BFF",
  in_progress: "#F39C12",
  review: "#9B59B6",
  done: "#2ECC71",
};

/*~~~~~~~~$ Task Query Defaults $~~~~~~~~*/
export const TASKS_PAGE_SIZE = 6;
export const TASK_ORDER_STEP = 1_000;

/*~~~~~~~~$ Form Defaults $~~~~~~~~*/
export const DEFAULT_TASK_FORM_VALUES: ITaskFormValues = {
  title: "",
  description: "",
  column: "backlog",
};

/*~~~~~~~~$ Query Helpers $~~~~~~~~*/
export function normalizeSearchTerm(value: string): string {
  return value.trim();
}

export function buildTaskQueryParams(
  params: ITaskQueryParams,
): Record<string, string | number | undefined> {
  const normalizedSearchTerm = normalizeSearchTerm(params.searchTerm);
  const whereFilter =
    normalizedSearchTerm.length > 0
      ? JSON.stringify({
          column: { eq: params.column },
          or: [
            { title: { contains: normalizedSearchTerm } },
            { description: { contains: normalizedSearchTerm } },
          ],
        })
      : undefined;

  return {
    _page: params.page,
    _per_page: params.limit,
    _sort: "order",
    column: whereFilter ? undefined : params.column,
    _where: whereFilter,
  };
}

export function parseTotalCountHeader(
  rawValue: string | number | null | undefined,
): number {
  if (typeof rawValue === "number") {
    return Number.isFinite(rawValue) ? rawValue : 0;
  }

  if (typeof rawValue === "string") {
    const parsedValue = Number.parseInt(rawValue, 10);
    return Number.isNaN(parsedValue) ? 0 : parsedValue;
  }

  return 0;
}

export function buildTaskPageResponse(
  items: ITask[],
  page: number,
  limit: number,
  totalCount: number,
): ITaskPageResponse {
  const nextPage = page * limit < totalCount ? page + 1 : null;

  return {
    items,
    page,
    limit,
    totalCount,
    nextPage,
  };
}

export function getNextTasksPage(
  lastPage: ITaskPageResponse,
): number | undefined {
  return lastPage.nextPage ?? undefined;
}

export function flattenTaskPages(
  pages: ITaskPageResponse[] | undefined,
): ITask[] {
  if (!pages) {
    return [];
  }

  return sortTasksByOrder(pages.flatMap((page) => page.items));
}

export function sortTasksByOrder(tasks: ITask[]): ITask[] {
  return [...tasks].sort((firstTask, secondTask) => {
    const orderDelta = firstTask.order - secondTask.order;

    if (orderDelta !== 0) {
      return orderDelta;
    }

    return firstTask.id.localeCompare(secondTask.id);
  });
}

export function normalizeDropIndex(
  targetIndex: number,
  maxLength: number,
): number {
  if (!Number.isFinite(targetIndex)) {
    return maxLength;
  }

  const truncatedIndex = Math.trunc(targetIndex);

  return Math.max(0, Math.min(maxLength, truncatedIndex));
}

/** Puts a task at a drop position and gives it an order between its new neighbours. */
export function insertTaskAt(
  items: ITask[],
  task: ITask,
  targetIndex: number,
): ITask[] {
  const sourceIndex = items.findIndex((item) => item.id === task.id);
  const rest = items.filter((item) => item.id !== task.id);
  const dropIndex = normalizeDropIndex(targetIndex, items.length);
  const index =
    sourceIndex !== -1 && sourceIndex < dropIndex ? dropIndex - 1 : dropIndex;

  const before = rest[index - 1]?.order;
  const after = rest[index]?.order;
  let order = TASK_ORDER_STEP;

  if (before !== undefined && after !== undefined) {
    order = (before + after) / 2;
  } else if (before !== undefined) {
    order = before + TASK_ORDER_STEP;
  } else if (after !== undefined) {
    order = after - TASK_ORDER_STEP;
  }

  return [...rest.slice(0, index), { ...task, order }, ...rest.slice(index)];
}

/** Spreads items over the loaded pages. The last loaded page takes any extra item. */
export function redistributePages(
  pages: ITaskPageResponse[],
  items: ITask[],
): ITaskPageResponse[] {
  const loadedBefore = pages.reduce((total, page) => total + page.items.length, 0);
  const totalCount = Math.max(
    0,
    (pages[0]?.totalCount ?? loadedBefore) + items.length - loadedBefore,
  );
  let cursor = 0;

  return pages.map((page, index) => {
    const isLast = index === pages.length - 1;
    const end = isLast ? items.length : cursor + page.items.length;
    const pageItems = items.slice(cursor, end);
    cursor = end;

    return { ...page, items: pageItems, totalCount };
  });
}

/*~~~~~~~~$ Dialog & Form Helpers $~~~~~~~~*/
export function mapTaskToFormValues(
  task: ITask | null,
  fallbackColumn: TTaskColumn,
): ITaskFormValues {
  if (!task) {
    return {
      ...DEFAULT_TASK_FORM_VALUES,
      column: fallbackColumn,
    };
  }

  return {
    title: task.title,
    description: task.description,
    column: task.column,
  };
}

export function createInitialTaskDialogState(): ITaskDialogState {
  return {
    isOpen: false,
    mode: "create",
    activeColumn: "backlog",
    task: null,
  };
}

/*~~~~~~~~$ Drag and Drop Helpers $~~~~~~~~*/
export function serializeTaskDragPayload(payload: TTaskDragPayload): string {
  return JSON.stringify(payload);
}

export function parseTaskDragPayload(
  serializedPayload: string,
): TTaskDragPayload | null {
  try {
    const parsedPayload = JSON.parse(
      serializedPayload,
    ) as Partial<TTaskDragPayload>;
    const sourceColumn = parsedPayload.sourceColumn;
    const taskId = parsedPayload.taskId;

    const hasValidColumn =
      typeof sourceColumn === "string" &&
      TASK_COLUMNS.includes(sourceColumn as TTaskColumn);

    const hasValidTaskId =
      typeof taskId === "string" && taskId.trim().length > 0;

    if (!hasValidColumn || !hasValidTaskId) {
      return null;
    }

    return {
      taskId: taskId.trim(),
      sourceColumn: sourceColumn as TTaskColumn,
    };
  } catch {
    return null;
  }
}
