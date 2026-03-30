'use client';

/*~~~~~~~~$ Imports $~~~~~~~~*/
import { zodResolver } from '@hookform/resolvers/zod';
import {
    Alert,
    AlertTitle,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    MenuItem,
    Stack,
    TextField,
    Typography,
} from '@mui/material';
import { useEffect } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useCreateTask } from '@/app/_hooks/useCreateTask';
import { useUpdateTask } from '@/app/_hooks/useUpdateTask';
import { taskFormSchema } from '@/app/_schemas/task.schema';
import { buildUserFriendlyError } from '@/handlers/error.handlers';
import { COLUMN_LABELS, mapTaskToFormValues } from '@/handlers/task.handlers';
import type { ITaskFormValues } from '@/interfaces/task.interface';
import { useBoardStore } from '@/stores/board.store';
import { TASK_COLUMNS } from '@/types/task.types';

/*~~~~~~~~$ Component $~~~~~~~~*/
export function TaskFormDialog() {
    const taskDialog = useBoardStore((state) => state.taskDialog);
    const closeTaskDialog = useBoardStore((state) => state.closeTaskDialog);

    const createTask = useCreateTask();
    const updateTask = useUpdateTask();

    const form = useForm<ITaskFormValues>({
        resolver: zodResolver(taskFormSchema),
        defaultValues: mapTaskToFormValues(null, taskDialog.activeColumn),
    });

    const {
        control,
        formState: { errors },
    } = form;

    const isSubmitting = createTask.isPending || updateTask.isPending;
    const modeLabel = taskDialog.mode === 'create' ? 'Create task' : 'Update task';

    const submitError = createTask.error ?? updateTask.error;
    const friendlySubmitError = submitError
        ? buildUserFriendlyError(submitError)
        : null;

    const titlePlaceholder =
        taskDialog.mode === 'create'
            ? `plan next step for ${COLUMN_LABELS[taskDialog.activeColumn]}`
            : 'update task title';

    const descriptionPlaceholder =
        taskDialog.mode === 'create'
            ? 'write clear details and next steps'
            : 'update details for this task';

    useEffect(() => {
        form.reset(mapTaskToFormValues(taskDialog.task, taskDialog.activeColumn));
    }, [taskDialog.activeColumn, taskDialog.mode, taskDialog.task, form]);

    const handleClose = () => {
        if (isSubmitting) {
            return;
        }

        closeTaskDialog();
    };

    const handleSubmit = form.handleSubmit(async (values) => {
        try {
            if (taskDialog.mode === 'edit' && taskDialog.task) {
                await updateTask.mutateAsync({
                    taskId: taskDialog.task.id,
                    payload: values,
                });
            } else {
                await createTask.mutateAsync(values);
            }

            closeTaskDialog();
        } catch {
            // Keep dialog open and let the inline alert explain failure.
        }
    });

    return (
        <Dialog
            open={taskDialog.isOpen}
            onClose={handleClose}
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
                {modeLabel}
            </DialogTitle>

            <DialogContent dividers sx={{ maxHeight: { xs: '62dvh', md: '66dvh' } }}>
                <Stack spacing={1.8} mt={0.6}>
                    {friendlySubmitError ? (
                        <Alert severity="error" variant="outlined">
                            <AlertTitle>{friendlySubmitError.title}</AlertTitle>

                            {friendlySubmitError.description}

                            {friendlySubmitError.hint ? (
                                <Typography variant="caption" color="text.secondary" display="block" mt={0.8}>
                                    {friendlySubmitError.hint}
                                </Typography>
                            ) : null}
                        </Alert>
                    ) : null}

                    <Controller
                        name="title"
                        control={control}
                        render={({ field }) => (
                            <TextField
                                label="Title"
                                placeholder={titlePlaceholder}
                                autoFocus
                                fullWidth
                                value={field.value ?? ''}
                                onChange={field.onChange}
                                onBlur={field.onBlur}
                                name={field.name}
                                inputRef={field.ref}
                                error={Boolean(errors.title)}
                                helperText={errors.title?.message}
                            />
                        )}
                    />

                    <Controller
                        name="description"
                        control={control}
                        render={({ field }) => (
                            <TextField
                                label="Description"
                                placeholder={descriptionPlaceholder}
                                multiline
                                minRows={5}
                                maxRows={14}
                                fullWidth
                                value={field.value ?? ''}
                                onChange={field.onChange}
                                onBlur={field.onBlur}
                                name={field.name}
                                inputRef={field.ref}
                                error={Boolean(errors.description)}
                                helperText={errors.description?.message}
                            />
                        )}
                    />

                    <Controller
                        name="column"
                        control={control}
                        render={({ field }) => (
                            <TextField
                                select
                                label="Column"
                                fullWidth
                                value={field.value ?? taskDialog.activeColumn}
                                onChange={(event) => {
                                    field.onChange(event.target.value);
                                }}
                                onBlur={field.onBlur}
                                name={field.name}
                                inputRef={field.ref}
                                error={Boolean(errors.column)}
                                helperText={errors.column?.message ?? 'Choose task column'}
                            >
                                {TASK_COLUMNS.map((column) => (
                                    <MenuItem key={column} value={column}>
                                        {COLUMN_LABELS[column]}
                                    </MenuItem>
                                ))}
                            </TextField>
                        )}
                    />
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
                <Button onClick={handleClose} disabled={isSubmitting}>
                    Cancel
                </Button>

                <Button onClick={handleSubmit} variant="contained" disabled={isSubmitting}>
                    {isSubmitting ? 'Saving' : modeLabel}
                </Button>
            </DialogActions>
        </Dialog>
    );
}
