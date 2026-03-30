import type { TTaskColumn, TTaskDialogMode, TTaskId } from "@/types/task.types";

/*~~~~~~~~$ Task Domain Interfaces $~~~~~~~~*/
export interface ITask {
  id: TTaskId;
  title: string;
  description: string;
  column: TTaskColumn;
  order: number;
}

export interface ITaskApiRecord {
  id: string | number;
  title: string;
  description: string;
  column: TTaskColumn;
  order?: number;
}

export interface ITaskJsonServerPageResponse {
  first: number;
  prev: number | null;
  next: number | null;
  last: number;
  pages: number;
  items: number;
  data: ITaskApiRecord[];
}

export type TTaskListApiResponse =
  | ITaskApiRecord[]
  | ITaskJsonServerPageResponse;

export interface ITaskPayload {
  title: string;
  description: string;
  column: TTaskColumn;
  order?: number;
}

export interface ITaskReorderParams {
  taskId: TTaskId;
  sourceColumn: TTaskColumn;
  targetColumn: TTaskColumn;
  targetIndex: number;
}

export interface ITaskFormValues {
  title: string;
  description: string;
  column: TTaskColumn;
}

export interface ITaskQueryParams {
  column: TTaskColumn;
  searchTerm: string;
  page: number;
  limit: number;
}

export interface ITaskPageResponse {
  items: ITask[];
  page: number;
  limit: number;
  totalCount: number;
  nextPage: number | null;
}

export interface ITaskDialogState {
  isOpen: boolean;
  mode: TTaskDialogMode;
  activeColumn: TTaskColumn;
  task: ITask | null;
}
