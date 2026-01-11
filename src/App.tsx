import { BrowserRouter, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './stores/AuthContext';
import { PasswordSetupPage } from './pages/PasswordSetupPage';
import { LoginPage } from './pages/LoginPage';
import { EntriesPage } from './pages/EntriesPage';
import { EntryEditorPage } from './pages/EntryEditorPage';
import { EntryDetailPage } from './pages/EntryDetailPage';
import { EntryEditPage } from './pages/EntryEditPage';
import { ProtectedRoute } from './components/common/ProtectedRoute';
import { authService } from './services/authService';
import { ChangePasswordDialog } from './components/auth/ChangePasswordDialog';
import { Button, Box, Snackbar, Alert } from '@mui/material';
import { useState } from 'react';

// Main app layout with navigation
const MainApp = () => {
  const { logout, changePassword } = useAuth();
  const navigate = useNavigate();
  const [changePasswordOpen, setChangePasswordOpen] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleChangePasswordSuccess = () => {
    setSuccessMessage('Password changed successfully');
  };

  const handleCloseSuccessMessage = () => {
    setSuccessMessage(null);
  };

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <h1>Journal App</h1>
        <Box sx={{ display: 'flex', gap: 2 }}>
          <Button variant="outlined" onClick={() => navigate('/entries')}>
            Entries
          </Button>
          <Button variant="outlined" onClick={() => setChangePasswordOpen(true)}>
            Change Password
          </Button>
          <Button variant="outlined" color="secondary" onClick={handleLogout}>
            Logout
          </Button>
        </Box>
      </Box>

      <ChangePasswordDialog
        open={changePasswordOpen}
        onClose={() => setChangePasswordOpen(false)}
        onSubmit={changePassword}
        onSuccess={handleChangePasswordSuccess}
      />

      <Snackbar
        open={successMessage !== null}
        autoHideDuration={6000}
        onClose={handleCloseSuccessMessage}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert onClose={handleCloseSuccessMessage} severity="success" sx={{ width: '100%' }}>
          {successMessage}
        </Alert>
      </Snackbar>
    </Box>
  );
};

// Public route wrapper for setup (redirects if already initialized)
const SetupPublicRoute = ({ children }: { children: React.ReactNode }) => {
  const isInitialized = authService.isInitialized();

  if (isInitialized) {
    // Check if authenticated, redirect accordingly
    const isAuthenticated = authService.checkAuthStatus();
    return <Navigate to={isAuthenticated ? '/' : '/login'} replace />;
  }

  return <>{children}</>;
};

// Public route wrapper for login (redirects if already authenticated or not initialized)
const LoginPublicRoute = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated, isLoading } = useAuth();
  const isInitialized = authService.isInitialized();

  if (isLoading) {
    return <div>Loading...</div>;
  }

  // If app is not initialized, redirect to setup
  if (!isInitialized) {
    return <Navigate to="/setup" replace />;
  }

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
};

const AppRoutes = () => {
  // Check initialization status on app load
  const isInitialized = authService.isInitialized();

  return (
    <Routes>
      <Route
        path="/setup"
        element={
          <SetupPublicRoute>
            <PasswordSetupPage />
          </SetupPublicRoute>
        }
      />
      <Route
        path="/login"
        element={
          <LoginPublicRoute>
            <LoginPage />
          </LoginPublicRoute>
        }
      />
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <Navigate to="/entries" replace />
          </ProtectedRoute>
        }
      />
      <Route
        path="/entries"
        element={
          <ProtectedRoute>
            <MainApp />
            <EntriesPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/entry/new"
        element={
          <ProtectedRoute>
            <MainApp />
            <EntryEditorPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/entry/:id"
        element={
          <ProtectedRoute>
            <MainApp />
            <EntryDetailPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/entry/:id/edit"
        element={
          <ProtectedRoute>
            <MainApp />
            <EntryEditPage />
          </ProtectedRoute>
        }
      />
      {/* Catch-all route: redirect based on initialization status */}
      <Route
        path="*"
        element={
          <Navigate to={isInitialized ? '/login' : '/setup'} replace />
        }
      />
    </Routes>
  );
};

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;

