'use client';

/*~~~~~~~~$ Imports $~~~~~~~~*/
import {
    Card,
    CardContent,
    CardHeader,
    Skeleton,
    Stack,
} from '@mui/material';

/*~~~~~~~~$ Component $~~~~~~~~*/
export function TaskCardSkeleton() {
    return (
        <Card
            variant="outlined"
            sx={{
                borderRadius: 2.5,
                borderColor: 'divider',
                backgroundColor: 'background.paper',
                boxShadow: '0 2px 10px rgba(15, 23, 42, 0.04)',
            }}
        >
            <CardHeader
                title={<Skeleton variant="text" width="74%" height={30} sx={{ transform: 'none' }} />}
                action={
                    <Stack direction="row" spacing={0.25} sx={{ flexShrink: 0 }}>
                        <Skeleton variant="circular" width={28} height={28} />
                        <Skeleton variant="circular" width={28} height={28} />
                        <Skeleton variant="circular" width={28} height={28} />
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
                <Stack spacing={0.8}>
                    <Skeleton variant="text" height={20} sx={{ transform: 'none' }} />
                    <Skeleton variant="text" height={20} sx={{ transform: 'none' }} />
                    <Skeleton variant="text" width="86%" height={20} sx={{ transform: 'none' }} />
                </Stack>
            </CardContent>
        </Card>
    );
}
