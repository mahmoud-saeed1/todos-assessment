"use client";

/*~~~~~~~~$ Imports $~~~~~~~~*/
import { create } from "zustand";
import { createInitialTaskDialogState } from "@/handlers/task.handlers";
import type { TBoardStore } from "@/types/board.types";

/*~~~~~~~~$ Store $~~~~~~~~*/
export const useBoardStore = create<TBoardStore>((set) => ({
  searchTerm: "",
  setSearchTerm: (value) => {
    set({ searchTerm: value });
  },

  toast: {
    isOpen: false,
    message: "",
    severity: "info",
  },

  showToast: (message, severity = "info") => {
    set({
      toast: {
        isOpen: true,
        message,
        severity,
      },
    });
  },

  hideToast: () => {
    set((state) => ({
      toast: {
        ...state.toast,
        isOpen: false,
      },
    }));
  },

  themeMode: "light",
  toggleThemeMode: () => {
    set((state) => ({
      themeMode: state.themeMode === "light" ? "dark" : "light",
    }));
  },

  taskDialog: createInitialTaskDialogState(),

  openCreateDialog: (column) => {
    set({
      taskDialog: {
        isOpen: true,
        mode: "create",
        activeColumn: column,
        task: null,
      },
    });
  },

  openEditDialog: (task) => {
    set({
      taskDialog: {
        isOpen: true,
        mode: "edit",
        activeColumn: task.column,
        task,
      },
    });
  },

  closeTaskDialog: () => {
    set({
      taskDialog: createInitialTaskDialogState(),
    });
  },
}));
