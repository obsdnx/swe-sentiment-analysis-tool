import { createTheme } from '@mui/material/styles';

const theme = createTheme({
  palette: {
    mode: 'dark',
    background: { default: '#070d1b', paper: '#0f172a' },
    primary:    { main: '#3b82f6' },
    secondary:  { main: '#8b5cf6' },
    success:    { main: '#10b981' },
    error:      { main: '#f43f5e' },
    warning:    { main: '#f59e0b' },
    text:       { primary: '#f1f5f9', secondary: '#94a3b8' },
    divider:    '#1e293b',
  },
  typography: {
    fontFamily: "'Inter', -apple-system, sans-serif",
    h1: { fontWeight: 800 }, h2: { fontWeight: 700 },
    h3: { fontWeight: 700 }, h4: { fontWeight: 700 },
    h5: { fontWeight: 600 }, h6: { fontWeight: 600 },
  },
  shape: { borderRadius: 12 },
  components: {
    MuiPaper: {
      styleOverrides: {
        root: { backgroundImage: 'none', backgroundColor: '#0f172a', border: '1px solid #1e293b' },
      },
    },
    MuiButton: {
      styleOverrides: { root: { textTransform: 'none', fontWeight: 600, borderRadius: 8 } },
    },
    MuiChip: {
      styleOverrides: { root: { fontWeight: 600, fontSize: '0.7rem' } },
    },
  },
});

export default theme;
