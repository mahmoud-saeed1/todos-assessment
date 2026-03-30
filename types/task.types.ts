/*~~~~~~~~$ Task Domain Types $~~~~~~~~*/
export const TASK_COLUMNS = [
  "backlog",
  "in_progress",
  "review",
  "done",
] as const;

export type TTaskColumn = (typeof TASK_COLUMNS)[number];
export type TTaskId = string;

export type TTaskDialogMode = "create" | "edit";

export type TThemeMode = "light" | "dark";

export type TTaskDragPayload = {
  taskId: TTaskId;
  sourceColumn: TTaskColumn;
};
