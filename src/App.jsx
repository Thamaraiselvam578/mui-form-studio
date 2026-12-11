import MainLayout from './layout/MainLayout';
import { CssBaseline, createTheme, ThemeProvider } from '@mui/material';

const theme = createTheme({
    cssVariables: {
        colorSchemeSelector: 'data-mui-color-scheme',
    },
    colorSchemes: {
        light: {
            palette: {
                primary: {
                    main: '#4f46e5',
                    light: '#818cf8',
                    dark: '#3730a3',
                },
                secondary: {
                    main: '#0ea5e9',
                    light: '#38bdf8',
                    dark: '#0369a1',
                },
                background: {
                    default: '#f1f5f9',
                    paper: '#ffffff',
                },
                divider: '#e2e8f0',
            },
        },
        dark: {
            palette: {
                primary: {
                    main: '#818cf8',
                    light: '#a5b4fc',
                    dark: '#4f46e5',
                },
                secondary: {
                    main: '#38bdf8',
                    light: '#7dd3fc',
                    dark: '#0284c7',
                },
                background: {
                    default: '#0b1120',
                    paper: '#111827',
                },
                divider: '#1e293b',
            },
        },
    },
    shape: {
        borderRadius: 10,
    },
    typography: {
        fontFamily: [
            'Inter',
            '-apple-system',
            'BlinkMacSystemFont',
            '"Segoe UI"',
            'Roboto',
            '"Helvetica Neue"',
            'Arial',
            'sans-serif',
        ].join(','),
        h6: {
            fontWeight: 600,
            letterSpacing: '-0.01em',
        },
        subtitle1: {
            fontWeight: 600,
        },
        subtitle2: {
            fontWeight: 600,
        },
    },
    components: {
        MuiButton: {
            defaultProps: {
                disableElevation: true,
                variant: 'contained',
            },
            styleOverrides: {
                root: {
                    textTransform: 'none',
                    fontWeight: 600,
                    borderRadius: 8,
                },
            },
        },
        MuiPaper: {
            defaultProps: {
                elevation: 0,
            },
            styleOverrides: {
                root: ({ theme }) => ({
                    backgroundImage: 'none',
                    borderRadius: 12,
                    border: `1px solid ${(theme.vars || theme).palette.divider}`,
                }),
            },
        },
        MuiChip: {
            styleOverrides: {
                root: {
                    fontWeight: 500,
                },
            },
        },
        MuiTooltip: {
            defaultProps: {
                arrow: true,
            },
        },
    },
});

function App() {
    return (
        <ThemeProvider theme={theme} defaultMode="light">
            <CssBaseline />
            <MainLayout />
        </ThemeProvider>
    );
}

export default App;
