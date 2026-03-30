import type { ITask } from "@/interfaces/task.interface";
import type { TTaskColumn } from "@/types/task.types";

/*~~~~~~~~$ Kanban Component Interfaces $~~~~~~~~*/
export interface IBoardToolbarProps {
  searchTerm: string;
  onSearchTermChange: (value: string) => void;
}

export interface ITaskColumnProps {
  column: TTaskColumn;
  searchTerm: string;
  onTaskDrop: (
    targetColumn: TTaskColumn,
    serializedPayload: string,
    targetIndex: number,
  ) => void;
}

export interface ITaskCardProps {
  task: ITask;
  onViewTask: (task: ITask) => void;
  onEditTask: (task: ITask) => void;
  onDeleteTask: (task: ITask) => void;
}

export interface ITaskFormDialogProps {
  isOpen: boolean;
  modeLabel: string;
  isSubmitting: boolean;
  onClose: () => void;
  onSubmit: () => void;
}
