import { createTheme, alpha } from '@mui/material/styles';

export const buildTheme = (mode) => {
  const dark = mode === 'dark';
  return createTheme({
    palette: {
      mode,
      primary:    { main: '#6c63ff', light: '#9c95ff', dark: '#4a42cc' },
      secondary:  { main: '#22d3a5', light: '#5ee8c8', dark: '#0f9e77' },
      success:    { main: '#22d3a5' },
      error:      { main: '#ff5a7e' },
      warning:    { main: '#f59e0b' },
      info:       { main: '#38bdf8' },
      background: {
        default: dark ? '#090b10' : '#f5f6fa',
        paper:   dark ? '#0f1117' : '#ffffff',
      },
      text: {
        primary:   dark ? '#e8eaf2' : '#0d0f1a',
        secondary: dark ? '#7c8098' : '#5a5f7a',
        disabled:  dark ? '#3d4158' : '#b0b5cc',
      },
      divider: dark ? 'rgba(255,255,255,0.055)' : 'rgba(0,0,0,0.07)',
    },
    typography: {
      fontFamily: '"Plus Jakarta Sans", sans-serif',
      h1: { fontFamily: '"Outfit", sans-serif', fontWeight: 800 },
      h2: { fontFamily: '"Outfit", sans-serif', fontWeight: 800 },
      h3: { fontFamily: '"Outfit", sans-serif', fontWeight: 700 },
      h4: { fontFamily: '"Outfit", sans-serif', fontWeight: 700 },
      h5: { fontFamily: '"Outfit", sans-serif', fontWeight: 700 },
      h6: { fontFamily: '"Outfit", sans-serif', fontWeight: 600 },
      button: { fontFamily: '"Plus Jakarta Sans", sans-serif', fontWeight: 600 },
    },
    shape: { borderRadius: 14 },
    shadows: [
      'none',
      dark ? '0 1px 3px rgba(0,0,0,0.4)' : '0 1px 3px rgba(0,0,0,0.08)',
      dark ? '0 2px 8px rgba(0,0,0,0.5)' : '0 2px 8px rgba(0,0,0,0.1)',
      dark ? '0 4px 16px rgba(0,0,0,0.5)' : '0 4px 16px rgba(0,0,0,0.1)',
      dark ? '0 8px 32px rgba(0,0,0,0.6)' : '0 8px 32px rgba(0,0,0,0.12)',
      ...Array(20).fill(dark ? '0 12px 40px rgba(0,0,0,0.7)' : '0 12px 40px rgba(0,0,0,0.14)'),
    ],
    components: {
      MuiCssBaseline: { styleOverrides: { body: { scrollBehavior: 'smooth' } } },
      MuiCard: {
        styleOverrides: {
          root: {
            backgroundImage: 'none',
            border: dark ? '1px solid rgba(255,255,255,0.055)' : '1px solid rgba(0,0,0,0.07)',
            boxShadow: dark ? '0 2px 12px rgba(0,0,0,0.4)' : '0 2px 12px rgba(0,0,0,0.06)',
          },
        },
      },
      MuiButton: {
        styleOverrides: {
          root: { textTransform: 'none', fontWeight: 600, borderRadius: 10, letterSpacing: '-0.01em' },
          contained: { boxShadow: 'none', '&:hover': { boxShadow: 'none' } },
        },
      },
      MuiChip:    { styleOverrides: { root: { fontWeight: 600, fontFamily: '"Plus Jakarta Sans", sans-serif' } } },
      MuiOutlinedInput: { styleOverrides: { root: { borderRadius: 10 } } },
      MuiPaper: {
        styleOverrides: {
          root: {
            backgroundImage: 'none',
            border: dark ? '1px solid rgba(255,255,255,0.055)' : '1px solid rgba(0,0,0,0.07)',
          },
        },
      },
    },
  });
};
