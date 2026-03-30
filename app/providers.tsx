'use client';

/*~~~~~~~~$ Imports $~~~~~~~~*/
import { QueryClientProvider } from '@tanstack/react-query';
import { CssBaseline, ThemeProvider, createTheme } from '@mui/material';
import { useMemo, useState } from 'react';
import type { IChildrenProps } from '@/interfaces/common.interface';
import { createQueryClient } from '@/lib/queryClient';
import { useBoardStore } from '@/stores/board.store';

/*~~~~~~~~$ Component $~~~~~~~~*/
export function AppProviders({ children }: IChildrenProps) {
    const [queryClient] = useState(createQueryClient);

    const themeMode = useBoardStore((state) => state.themeMode);

    const theme = useMemo(
        () =>
            createTheme({
                palette: {
                    mode: themeMode,
                    primary: {
                        main: '#6366f1',
                    },
                    secondary: {
                        main: '#8b5cf6',
                    },
                    background:
                        themeMode === 'dark'
                            ? {
                                default: '#0b1020',
                                paper: '#141b34',
                            }
                            : {
                                default: '#f3f6ff',
                                paper: '#ffffff',
                            },
                },
                shape: {
                    borderRadius: 14,
                },
                typography: {
                    fontFamily: 'var(--font-geist-sans), Arial, Helvetica, sans-serif',
                },
                components: {
                    MuiPaper: {
                        styleOverrides: {
                            root: {
                                backgroundImage: 'none',
                            },
                        },
                    },
                    MuiButton: {
                        styleOverrides: {
                            root: {
                                textTransform: 'none',
                                fontWeight: 600,
                            },
                        },
                    },
                },
            }),
        [themeMode]
    );

    return (
        <QueryClientProvider client={queryClient}>
            <ThemeProvider theme={theme}>
                <CssBaseline />
                {children}
            </ThemeProvider>
        </QueryClientProvider>
    );
}
