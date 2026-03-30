import type { ITaskPayload } from "@/interfaces/task.interface";
import type { TTaskColumn, TTaskId } from "@/types/task.types";

/*~~~~~~~~$ Mutation Variables Types $~~~~~~~~*/
export type TUpdateTaskMutationVariables = {
  taskId: TTaskId;
  payload: Partial<ITaskPayload>;
};

export type TReorderTaskMutationVariables = {
  taskId: TTaskId;
  sourceColumn: TTaskColumn;
  targetColumn: TTaskColumn;
  targetIndex: number;
};

export type TDeleteTaskMutationVariables = {
  taskId: TTaskId;
};
