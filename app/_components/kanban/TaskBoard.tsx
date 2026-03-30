'use client';

/*~~~~~~~~$ Imports $~~~~~~~~*/
import { Alert, Box, Snackbar } from '@mui/material';
import { useDebouncedValue } from '@/app/_hooks/useDebouncedValue';
import { useMoveTask } from '@/app/_hooks/useMoveTask';
import { parseTaskDragPayload } from '@/handlers/task.handlers';
import { useBoardStore } from '@/stores/board.store';
import { TASK_COLUMNS, type TTaskColumn } from '@/types/task.types';
import { BoardToolbar } from './BoardToolbar';
import { TaskColumn } from './TaskColumn';
import { TaskFormDialog } from './TaskFormDialog';

/*~~~~~~~~$ Component $~~~~~~~~*/
export function TaskBoard() {
    const searchTerm = useBoardStore((state) => state.searchTerm);
    const setSearchTerm = useBoardStore((state) => state.setSearchTerm);
    const toast = useBoardStore((state) => state.toast);
    const showToast = useBoardStore((state) => state.showToast);
    const hideToast = useBoardStore((state) => state.hideToast);

    const moveTask = useMoveTask();

    const debouncedSearchTerm = useDebouncedValue(searchTerm, 300);

    const handleTaskDrop = (
        targetColumn: TTaskColumn,
        serializedPayload: string,
        targetIndex: number
    ) => {
        const dragPayload = parseTaskDragPayload(serializedPayload);

        if (!dragPayload) {
            showToast('Move failed invalid drag data', 'error');
            return;
        }

        moveTask.mutate({
            taskId: dragPayload.taskId,
            sourceColumn: dragPayload.sourceColumn,
            targetColumn,
            targetIndex,
        });
    };

    return (
        <Box
            component="main"
            sx={{
                width: '100%',
                maxWidth: 1820,
                mx: 'auto',
                px: { xs: 2, md: 3 },
                py: { xs: 2.2, md: 3.2 },
                minHeight: '100dvh',
            }}
        >
            <BoardToolbar
                searchTerm={searchTerm}
                onSearchTermChange={setSearchTerm}
            />

            <Box
                sx={{
                    display: 'grid',
                    gap: 2,
                    alignItems: 'start',
                    minHeight: { md: 'calc(100dvh - 220px)' },
                    gridTemplateColumns: {
                        xs: '1fr',
                        md: 'repeat(2, minmax(0, 1fr))',
                        xl: 'repeat(4, minmax(0, 1fr))',
                    },
                }}
            >
                {TASK_COLUMNS.map((column) => (
                    <TaskColumn
                        key={column}
                        column={column}
                        searchTerm={debouncedSearchTerm}
                        onTaskDrop={handleTaskDrop}
                    />
                ))}
            </Box>

            <TaskFormDialog />

            <Snackbar
                open={toast.isOpen}
                autoHideDuration={3200}
                onClose={() => {
                    hideToast();
                }}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
            >
                <Alert
                    severity={toast.severity}
                    variant="filled"
                    onClose={() => {
                        hideToast();
                    }}
                >
                    {toast.message}
                </Alert>
            </Snackbar>
        </Box>
    );
}
