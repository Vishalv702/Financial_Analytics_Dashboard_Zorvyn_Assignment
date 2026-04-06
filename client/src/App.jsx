import { useMemo } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider, CssBaseline, CircularProgress, Box, Snackbar, Alert } from '@mui/material';
import { useApp } from './context/AppContext';
import { buildTheme } from './context/theme';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import TransactionsPage from './pages/TransactionsPage';
import InsightsPage from './pages/InsightsPage';
import Layout from './components/Layout';

const ProtectedRoute = ({ children }) => {
  const { user, loading } = useApp();
  if (loading) return (
    <Box sx={{ display:'flex', justifyContent:'center', alignItems:'center', height:'100vh', bgcolor:'#090b10' }}>
      <CircularProgress sx={{ color:'#6c63ff' }} size={36} thickness={3} />
    </Box>
  );
  return user ? children : <Navigate to="/" replace />;
};

export default function App() {
  const { theme, toast } = useApp();
  const muiTheme = useMemo(() => buildTheme(theme), [theme]);

  return (
    <ThemeProvider theme={muiTheme}>
      <CssBaseline />
      <Routes>
        <Route path="/" element={<LoginPage />} />
        <Route path="/dashboard"    element={<ProtectedRoute><Layout><DashboardPage /></Layout></ProtectedRoute>} />
        <Route path="/transactions" element={<ProtectedRoute><Layout><TransactionsPage /></Layout></ProtectedRoute>} />
        <Route path="/insights"     element={<ProtectedRoute><Layout><InsightsPage /></Layout></ProtectedRoute>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      {/* Global toast */}
      <Snackbar open={!!toast} anchorOrigin={{ vertical:'bottom', horizontal:'right' }}>
        {toast && (
          <Alert severity={toast.severity} variant="filled" sx={{ borderRadius:2, fontFamily:'Plus Jakarta Sans', fontWeight:600 }}>
            {toast.message}
          </Alert>
        )}
      </Snackbar>
    </ThemeProvider>
  );
}
