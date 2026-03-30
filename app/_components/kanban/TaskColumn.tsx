'use client';

/*~~~~~~~~$ Imports $~~~~~~~~*/
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import {
    Alert,
    AlertTitle,
    Box,
    Button,
    CircularProgress,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Paper,
    Stack,
    Typography,
} from '@mui/material';
import { alpha } from '@mui/material/styles';
import type { DragEvent } from 'react';
import { Fragment, useCallback, useEffect, useRef, useState } from 'react';
import { useColumnTasks } from '@/app/_hooks/useColumnTasks';
import { useDeleteTask } from '@/app/_hooks/useDeleteTask';
import { buildUserFriendlyError } from '@/handlers/error.handlers';
import {
    COLUMN_ACCENT_COLORS,
    COLUMN_LABELS,
    flattenTaskPages,
} from '@/handlers/task.handlers';
import type { ITask } from '@/interfaces/task.interface';
import type { ITaskColumnProps } from '@/interfaces/kanban.interface';
import { useBoardStore } from '@/stores/board.store';
import { TaskCard } from './TaskCard';
import { TaskCardSkeleton } from './TaskCardSkeleton';

/*~~~~~~~~$ Component $~~~~~~~~*/
export function TaskColumn({ column, searchTerm, onTaskDrop }: ITaskColumnProps) {
    const openCreateDialog = useBoardStore((state) => state.openCreateDialog);
    const openEditDialog = useBoardStore((state) => state.openEditDialog);
    const [activeDropIndex, setActiveDropIndex] = useState<number | null>(null);
    const [taskViewing, setTaskViewing] = useState<ITask | null>(null);
    const [taskPendingDelete, setTaskPendingDelete] = useState<ITask | null>(null);
    const columnScrollContainerRef = useRef<HTMLDivElement | null>(null);
    const loadMoreTriggerRef = useRef<HTMLDivElement | null>(null);

    const {
        data,
        isLoading,
        isError,
        error,
        hasNextPage,
        isFetchingNextPage,
        isRefetching,
        fetchNextPage,
        refetch,
    } = useColumnTasks(column, searchTerm);

    const deleteTask = useDeleteTask();

    const tasks = flattenTaskPages(data?.pages);
    const hasSearchTerm = searchTerm.trim().length > 0;
    const accentColor = COLUMN_ACCENT_COLORS[column];
    const loadingSkeletonCount = 4;

    const loadError = isError ? buildUserFriendlyError(error) : null;

    useEffect(() => {
        if (!hasNextPage || isFetchingNextPage || isLoading || isError) {
            return;
        }

        if (typeof IntersectionObserver === 'undefined') {
            return;
        }

        const rootElement = columnScrollContainerRef.current;
        const triggerElement = loadMoreTriggerRef.current;

        if (!rootElement || !triggerElement) {
            return;
        }

        let hasRequestedNextPage = false;

        const observer = new IntersectionObserver(
            (entries) => {
                const isVisible = entries.some((entry) => entry.isIntersecting);

                if (!isVisible || hasRequestedNextPage) {
                    return;
                }

                hasRequestedNextPage = true;
                void fetchNextPage();
            },
            {
                root: rootElement,
                rootMargin: '180px 0px 180px 0px',
                threshold: 0.01,
            }
        );

        observer.observe(triggerElement);

        return () => {
            observer.disconnect();
        };
    }, [fetchNextPage, hasNextPage, isError, isFetchingNextPage, isLoading]);

    const handleDragOver = useCallback((event: DragEvent<HTMLDivElement>) => {
        event.preventDefault();
    }, []);

    const handleDropToEnd = useCallback(
        (event: DragEvent<HTMLDivElement>) => {
            event.preventDefault();
            const serializedPayload = event.dataTransfer.getData('application/x-kanban-task');

            if (!serializedPayload) {
                return;
            }

            setActiveDropIndex(null);
            onTaskDrop(column, serializedPayload, tasks.length);
        },
        [column, onTaskDrop, tasks.length]
    );

    const handleDropAtIndex = useCallback(
        (event: DragEvent<HTMLDivElement>, targetIndex: number) => {
            event.preventDefault();
            event.stopPropagation();

            const serializedPayload = event.dataTransfer.getData('application/x-kanban-task');

            if (!serializedPayload) {
                return;
            }

            setActiveDropIndex(null);
            onTaskDrop(column, serializedPayload, targetIndex);
        },
        [column, onTaskDrop]
    );

    const handleDropZoneDragOver = useCallback(
        (event: DragEvent<HTMLDivElement>, targetIndex: number) => {
            event.preventDefault();
            event.stopPropagation();
            if (activeDropIndex !== targetIndex) {
                setActiveDropIndex(targetIndex);
            }
        },
        [activeDropIndex]
    );

    const renderDropZone = (targetIndex: number) => {
        const isActive = activeDropIndex === targetIndex;

        return (
            <Box
                key={`drop-zone-${column}-${targetIndex}`}
                role="presentation"
                onDragOver={(event) => {
                    handleDropZoneDragOver(event, targetIndex);
                }}
                onDrop={(event) => {
                    handleDropAtIndex(event, targetIndex);
                }}
                onDragLeave={() => {
                    if (activeDropIndex === targetIndex) {
                        setActiveDropIndex(null);
                    }
                }}
                sx={{
                    mx: 0.2,
                    my: 0.15,
                    borderRadius: 999,
                    border: '2px dashed',
                    borderColor: isActive ? alpha(accentColor, 0.7) : 'transparent',
                    backgroundColor: isActive
                        ? alpha(accentColor, 0.12)
                        : 'transparent',
                    height: isActive ? 22 : 8,
                    transition: 'all 160ms ease',
                }}
            />
        );
    };

    const handleDeleteTask = useCallback(
        (task: ITask) => {
            setTaskPendingDelete(task);
        },
        []
    );

    const handleViewTask = useCallback((task: ITask) => {
        setTaskViewing(task);
    }, []);

    const handleViewDialogClose = useCallback(() => {
        setTaskViewing(null);
    }, []);

    const handleDeleteDialogClose = useCallback(() => {
        if (deleteTask.isPending) {
            return;
        }

        setTaskPendingDelete(null);
    }, [deleteTask.isPending]);

    const handleDeleteConfirm = useCallback(async () => {
        if (!taskPendingDelete) {
            return;
        }

        try {
            await deleteTask.mutateAsync({ taskId: taskPendingDelete.id });
            setTaskPendingDelete(null);
        } catch {
            // Toast feedback is handled by mutation hook.
        }
    }, [deleteTask, taskPendingDelete]);

    const deleteTargetTitle = taskPendingDelete?.title ?? '';

    const deleteConfirmationDescription = deleteTargetTitle
        ? `remove task ${deleteTargetTitle} from ${COLUMN_LABELS[column]}`
        : 'remove this task';

    return (
        <Paper
            elevation={0}
            onDragOver={handleDragOver}
            onDrop={handleDropToEnd}
            sx={{
                p: 1.2,
                border: '1px solid',
                borderColor: 'divider',
                borderRadius: 3,
                minHeight: 540,
                height: { xs: 'auto', md: 'calc(100dvh - 240px)' },
                display: 'flex',
                flexDirection: 'column',
                backgroundColor: 'background.paper',
                overflow: 'hidden',
            }}
        >
            <Stack
                direction="row"
                alignItems="center"
                justifyContent="space-between"
                sx={{ px: 0.6, pt: 0.4, pb: 1.1 }}
            >
                <Stack direction="row" alignItems="center" spacing={1}>
                    <Box
                        sx={{
                            width: 9,
                            height: 9,
                            borderRadius: '50%',
                            backgroundColor: accentColor,
                        }}
                    />

                    <Typography variant="subtitle1" fontWeight={700}>
                        {COLUMN_LABELS[column]}
                    </Typography>

                    <Box
                        component="span"
                        sx={{
                            px: 1,
                            py: 0.15,
                            borderRadius: 999,
                            fontSize: 12,
                            fontWeight: 700,
                            backgroundColor: alpha(accentColor, 0.14),
                            color: 'text.primary',
                        }}
                    >
                        {tasks.length}
                    </Box>
                </Stack>

                <Button
                    size="small"
                    variant="outlined"
                    startIcon={<AddRoundedIcon fontSize="small" />}
                    onClick={() => {
                        openCreateDialog(column);
                    }}
                    sx={{ borderRadius: 999, textTransform: 'none', px: 1.5 }}
                >
                    Add
                </Button>
            </Stack>

            <Box
                ref={columnScrollContainerRef}
                sx={{
                    flex: 1,
                    overflowY: 'auto',
                    px: 0.4,
                    pb: 1,
                    '&::-webkit-scrollbar': {
                        width: 8,
                    },
                    '&::-webkit-scrollbar-track': {
                        backgroundColor: 'transparent',
                    },
                    '&::-webkit-scrollbar-thumb': {
                        backgroundColor: alpha(accentColor, 0.35),
                        borderRadius: 999,
                    },
                }}
            >
                <Stack spacing={0.95}>
                    {isLoading ? (
                        Array.from({ length: loadingSkeletonCount }).map((_, index) => (
                            <TaskCardSkeleton key={`task-skeleton-${column}-${index}`} />
                        ))
                    ) : null}

                    {isError ? (
                        <Alert severity="error" variant="outlined" sx={{ borderRadius: 2 }}>
                            <AlertTitle>{loadError?.title ?? 'Can not load tasks'}</AlertTitle>

                            <Typography variant="body2" color="text.primary">
                                {loadError?.description ?? 'Can not load this column'}
                            </Typography>

                            {loadError?.hint ? (
                                <Typography variant="caption" color="text.secondary" display="block" mt={0.5}>
                                    {loadError.hint}
                                </Typography>
                            ) : null}

                            <Button
                                size="small"
                                variant="text"
                                sx={{ mt: 0.8, px: 0 }}
                                onClick={() => {
                                    void refetch();
                                }}
                                disabled={isRefetching}
                            >
                                {isRefetching ? 'Loading again' : 'Try again'}
                            </Button>
                        </Alert>
                    ) : null}

                    {!isLoading && !isError && tasks.length === 0 ? (
                        <Typography variant="body2" color="text.secondary">
                            {hasSearchTerm
                                ? 'No task for this search in this column'
                                : 'No task in this column yet'}
                        </Typography>
                    ) : null}

                    {!isLoading && !isError && tasks.length === 0 ? renderDropZone(0) : null}

                    {!isLoading && !isError
                        ? tasks.map((task, index) => (
                            <Fragment key={task.id}>
                                {renderDropZone(index)}

                                <Box
                                    onDragOver={(event) => {
                                        handleDropZoneDragOver(event, index + 1);
                                    }}
                                    onDrop={(event) => {
                                        handleDropAtIndex(event, index + 1);
                                    }}
                                >
                                    <TaskCard
                                        task={task}
                                        onViewTask={handleViewTask}
                                        onEditTask={openEditDialog}
                                        onDeleteTask={handleDeleteTask}
                                    />
                                </Box>
                            </Fragment>
                        ))
                        : null}

                    {!isLoading && !isError && tasks.length > 0
                        ? renderDropZone(tasks.length)
                        : null}

                    {hasNextPage ? (
                        <Box
                            ref={loadMoreTriggerRef}
                            sx={{
                                minHeight: 34,
                                display: 'grid',
                                placeItems: 'center',
                            }}
                        >
                            {isFetchingNextPage ? (
                                <CircularProgress size={18} />
                            ) : (
                                <Typography variant="caption" color="text.secondary">
                                    Scroll down to load more
                                </Typography>
                            )}
                        </Box>
                    ) : null}

                </Stack>
            </Box>

            {hasNextPage ? (
                <Button
                    fullWidth
                    variant="text"
                    sx={{ mt: 0.6, borderTop: '1px dashed', borderColor: 'divider', borderRadius: 0 }}
                    onClick={() => {
                        fetchNextPage();
                    }}
                    disabled={isFetchingNextPage}
                >
                    {isFetchingNextPage ? 'Loading' : 'Load more'}
                </Button>
            ) : null}

            <Dialog
                open={Boolean(taskViewing)}
                onClose={handleViewDialogClose}
                fullWidth
                maxWidth="sm"
                scroll="paper"
                PaperProps={{
                    sx: {
                        maxHeight: 'calc(100dvh - 36px)',
                    },
                }}
            >
                <DialogTitle
                    sx={{
                        position: 'sticky',
                        top: 0,
                        zIndex: 2,
                        backgroundColor: 'background.paper',
                        borderBottom: '1px solid',
                        borderColor: 'divider',
                    }}
                >
                    Task info
                </DialogTitle>

                <DialogContent dividers sx={{ maxHeight: { xs: '62dvh', md: '66dvh' } }}>
                    <Stack spacing={1.25} mt={0.5}>
                        <Typography variant="caption" color="text.secondary">
                            Task id
                        </Typography>
                        <Typography variant="body2" color="text.primary">
                            {taskViewing?.id ?? ''}
                        </Typography>

                        <Typography variant="caption" color="text.secondary">
                            Title
                        </Typography>
                        <Box
                            sx={{
                                p: 1.25,
                                borderRadius: 1.5,
                                border: '1px solid',
                                borderColor: 'divider',
                                backgroundColor: 'background.default',
                                maxHeight: 150,
                                overflowY: 'auto',
                                '&::-webkit-scrollbar': {
                                    width: 8,
                                },
                                '&::-webkit-scrollbar-thumb': {
                                    borderRadius: 999,
                                    backgroundColor: alpha(accentColor, 0.35),
                                },
                            }}
                        >
                            <Typography
                                variant="body1"
                                color="text.primary"
                                sx={{
                                    whiteSpace: 'pre-wrap',
                                    wordBreak: 'break-word',
                                    overflowWrap: 'anywhere',
                                    lineHeight: 1.55,
                                }}
                            >
                                {taskViewing?.title ?? ''}
                            </Typography>
                        </Box>

                        <Typography variant="caption" color="text.secondary">
                            Description
                        </Typography>
                        <Box
                            sx={{
                                p: 1.25,
                                borderRadius: 1.5,
                                border: '1px solid',
                                borderColor: 'divider',
                                backgroundColor: 'background.default',
                                maxHeight: 220,
                                overflowY: 'auto',
                                '&::-webkit-scrollbar': {
                                    width: 8,
                                },
                                '&::-webkit-scrollbar-thumb': {
                                    borderRadius: 999,
                                    backgroundColor: alpha(accentColor, 0.35),
                                },
                            }}
                        >
                            <Typography
                                variant="body2"
                                color="text.primary"
                                sx={{
                                    whiteSpace: 'pre-wrap',
                                    wordBreak: 'break-word',
                                    overflowWrap: 'anywhere',
                                    lineHeight: 1.55,
                                }}
                            >
                                {taskViewing?.description ?? ''}
                            </Typography>
                        </Box>

                        <Typography variant="caption" color="text.secondary">
                            Column
                        </Typography>
                        <Typography variant="body2" color="text.primary">
                            {taskViewing ? COLUMN_LABELS[taskViewing.column] : ''}
                        </Typography>

                        <Typography variant="caption" color="text.secondary">
                            Order
                        </Typography>
                        <Typography variant="body2" color="text.primary">
                            {taskViewing ? String(taskViewing.order) : ''}
                        </Typography>
                    </Stack>
                </DialogContent>

                <DialogActions
                    sx={{
                        px: 3,
                        py: 1.6,
                        position: 'sticky',
                        bottom: 0,
                        zIndex: 2,
                        borderTop: '1px solid',
                        borderColor: 'divider',
                        backgroundColor: 'background.paper',
                    }}
                >
                    <Button onClick={handleViewDialogClose}>
                        Close
                    </Button>
                </DialogActions>
            </Dialog>

            <Dialog
                open={Boolean(taskPendingDelete)}
                onClose={handleDeleteDialogClose}
                fullWidth
                maxWidth="xs"
                scroll="paper"
                PaperProps={{
                    sx: {
                        maxHeight: 'calc(100dvh - 36px)',
                    },
                }}
            >
                <DialogTitle
                    sx={{
                        position: 'sticky',
                        top: 0,
                        zIndex: 2,
                        backgroundColor: 'background.paper',
                        borderBottom: '1px solid',
                        borderColor: 'divider',
                    }}
                >
                    Delete task
                </DialogTitle>

                <DialogContent dividers>
                    <Typography variant="body2" color="text.secondary" mt={0.5}>
                        {deleteConfirmationDescription}
                    </Typography>
                </DialogContent>

                <DialogActions
                    sx={{
                        px: 3,
                        py: 1.6,
                        position: 'sticky',
                        bottom: 0,
                        zIndex: 2,
                        borderTop: '1px solid',
                        borderColor: 'divider',
                        backgroundColor: 'background.paper',
                    }}
                >
                    <Button onClick={handleDeleteDialogClose} disabled={deleteTask.isPending}>
                        Cancel
                    </Button>

                    <Button
                        color="error"
                        variant="contained"
                        onClick={handleDeleteConfirm}
                        disabled={deleteTask.isPending}
                    >
                        {deleteTask.isPending ? 'Deleting' : 'Delete'}
                    </Button>
                </DialogActions>
            </Dialog>
        </Paper>
    );
}
