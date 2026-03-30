'use client';

/*~~~~~~~~$ Imports $~~~~~~~~*/
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import EditRoundedIcon from '@mui/icons-material/EditRounded';
import VisibilityRoundedIcon from '@mui/icons-material/VisibilityRounded';
import {
    Card,
    CardContent,
    CardHeader,
    IconButton,
    Stack,
    Tooltip,
    Typography,
} from '@mui/material';
import type { DragEvent } from 'react';
import { serializeTaskDragPayload } from '@/handlers/task.handlers';
import type { ITaskCardProps } from '@/interfaces/kanban.interface';
import type { TTaskDragPayload } from '@/types/task.types';

/*~~~~~~~~$ Component $~~~~~~~~*/
export function TaskCard({ task, onViewTask, onEditTask, onDeleteTask }: ITaskCardProps) {
    const handleDragStart = (event: DragEvent<HTMLDivElement>) => {
        const payload: TTaskDragPayload = {
            taskId: task.id,
            sourceColumn: task.column,
        };

        event.dataTransfer.effectAllowed = 'move';
        event.dataTransfer.setData('application/x-kanban-task', serializeTaskDragPayload(payload));
    };

    return (
        <Card
            draggable
            onDragStart={handleDragStart}
            variant="outlined"
            sx={{
                borderRadius: 2.5,
                borderColor: 'divider',
                cursor: 'grab',
                backgroundColor: 'background.paper',
                boxShadow: '0 2px 10px rgba(15, 23, 42, 0.04)',
                transition: 'transform 140ms ease, box-shadow 140ms ease',
                '&:hover': {
                    transform: 'translateY(-2px)',
                    boxShadow: '0 10px 24px rgba(15, 23, 42, 0.12)',
                },
                '&:active': {
                    cursor: 'grabbing',
                },
            }}
        >
            <CardHeader
                title={
                    <Tooltip title={task.title} placement="top-start" arrow>
                        <Typography
                            variant="subtitle1"
                            fontWeight={700}
                            noWrap
                            sx={{
                                display: 'block',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap',
                            }}
                        >
                            {task.title}
                        </Typography>
                    </Tooltip>
                }
                action={
                    <Stack direction="row" spacing={0.25} sx={{ flexShrink: 0 }}>
                        <Tooltip title="View task">
                            <IconButton
                                aria-label="View task"
                                size="small"
                                onClick={() => {
                                    onViewTask(task);
                                }}
                            >
                                <VisibilityRoundedIcon fontSize="small" />
                            </IconButton>
                        </Tooltip>

                        <Tooltip title="Edit task">
                            <IconButton
                                aria-label="Edit task"
                                size="small"
                                onClick={() => {
                                    onEditTask(task);
                                }}
                            >
                                <EditRoundedIcon fontSize="small" />
                            </IconButton>
                        </Tooltip>

                        <Tooltip title="Delete task">
                            <IconButton
                                aria-label="Delete task"
                                size="small"
                                color="error"
                                onClick={() => {
                                    onDeleteTask(task);
                                }}
                            >
                                <DeleteOutlineRoundedIcon fontSize="small" />
                            </IconButton>
                        </Tooltip>
                    </Stack>
                }
                sx={{
                    pb: 0.3,
                    alignItems: 'center',
                    '& .MuiCardHeader-content': {
                        minWidth: 0,
                        overflow: 'hidden',
                    },
                    '& .MuiCardHeader-action': {
                        m: 0,
                        ml: 1,
                        alignSelf: 'center',
                        flexShrink: 0,
                    },
                }}
            />

            <CardContent sx={{ pt: 0.9 }}>
                <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{
                        display: '-webkit-box',
                        WebkitLineClamp: 3,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                        whiteSpace: 'pre-line',
                    }}
                >
                    {task.description}
                </Typography>
            </CardContent>
        </Card>
    );
}
