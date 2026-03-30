import type { TTaskColumn } from "@/types/task.types";

/*~~~~~~~~$ Query Key Factories $~~~~~~~~*/
const TASKS_KEY = "tasks" as const;

export const tasksQueryKeys = {
  all: [TASKS_KEY] as const,
  columns: () => [TASKS_KEY, "column"] as const,
  column: (column: TTaskColumn, searchTerm: string) =>
    [TASKS_KEY, "column", column, searchTerm] as const,
};
