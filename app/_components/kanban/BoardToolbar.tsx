'use client';

/*~~~~~~~~$ Imports $~~~~~~~~*/
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import {
    Box,
    InputAdornment,
    Paper,
    Stack,
    TextField,
    Typography,
} from '@mui/material';
import type { IBoardToolbarProps } from '@/interfaces/kanban.interface';

/*~~~~~~~~$ Component $~~~~~~~~*/
export function BoardToolbar({
    searchTerm,
    onSearchTermChange,
}: IBoardToolbarProps) {
    return (
        <Paper
            elevation={0}
            sx={{
                p: { xs: 2, md: 2.4 },
                mb: 2.5,
                position: 'sticky',
                top: { xs: 8, md: 12 },
                zIndex: 20,
                borderRadius: 3,
                border: '1px solid',
                borderColor: 'divider',
                backdropFilter: 'blur(8px)',
                background:
                    'linear-gradient(180deg, rgba(99,102,241,0.08) 0%, rgba(99,102,241,0.03) 45%, rgba(99,102,241,0) 100%)',
            }}
        >
            <Stack
                direction={{ xs: 'column', md: 'row' }}
                spacing={2}
                alignItems={{ xs: 'stretch', md: 'center' }}
                justifyContent="space-between"
            >
                <Box>
                    <Typography component="h1" variant="h4" fontWeight={800} letterSpacing={0.3}>
                        Kanban work board
                    </Typography>
                    <Typography variant="body2" color="text.secondary" mt={0.55}>
                        Drag cards to move them
                    </Typography>
                </Box>

                <TextField
                    size="small"
                    placeholder="Search tasks by title or details"
                    value={searchTerm}
                    onChange={(event) => {
                        onSearchTermChange(event.target.value);
                    }}
                    sx={{
                        minWidth: { xs: '100%', md: 420 },
                        '& .MuiOutlinedInput-root': {
                            borderRadius: 999,
                            backgroundColor: 'background.paper',
                        },
                    }}
                    InputProps={{
                        startAdornment: (
                            <InputAdornment position="start">
                                <SearchRoundedIcon fontSize="small" />
                            </InputAdornment>
                        ),
                    }}
                />
            </Stack>
        </Paper>
    );
}
