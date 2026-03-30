import type { ITask, ITaskDialogState } from "@/interfaces/task.interface";
import type { TTaskColumn, TThemeMode } from "@/types/task.types";

/*~~~~~~~~$ Toast Types $~~~~~~~~*/
export type TToastSeverity = "success" | "error" | "info" | "warning";

export interface IToastState {
  isOpen: boolean;
  message: string;
  severity: TToastSeverity;
}

/*~~~~~~~~$ Board Store Types $~~~~~~~~*/
export type TBoardStore = {
  searchTerm: string;
  setSearchTerm: (value: string) => void;
  themeMode: TThemeMode;
  toggleThemeMode: () => void;
  taskDialog: ITaskDialogState;
  openCreateDialog: (column: TTaskColumn) => void;
  openEditDialog: (task: ITask) => void;
  closeTaskDialog: () => void;
  toast: IToastState;
  showToast: (message: string, severity?: TToastSeverity) => void;
  hideToast: () => void;
};
