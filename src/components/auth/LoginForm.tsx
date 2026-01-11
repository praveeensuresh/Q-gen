import { useState } from 'react';
import {
  Box,
  Button,
  TextField,
  Typography,
  Alert,
  Paper,
  CircularProgress,
} from '@mui/material';

interface LoginFormProps {
  onSubmit: (password: string) => Promise<boolean>;
  onError?: (error: string) => void;
  isLoading?: boolean;
}

export const LoginForm = ({
  onSubmit,
  onError,
  isLoading: externalIsLoading,
}: LoginFormProps) => {
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Clear previous errors
    setError(null);

    // Validate password field
    if (!password) {
      setError('Please enter your password');
      return;
    }

    const loadingState = externalIsLoading !== undefined ? externalIsLoading : isLoading;
    if (loadingState) {
      return;
    }

    setIsLoading(true);

    try {
      const success = await onSubmit(password);
      if (!success) {
        setError('Incorrect password. Please try again.');
        if (onError) {
          onError('Incorrect password');
        }
      }
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : 'Failed to verify password';
      setError(errorMessage);
      if (onError) {
        onError(errorMessage);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const currentIsLoading = externalIsLoading !== undefined ? externalIsLoading : isLoading;

  return (
    <Paper elevation={2} sx={{ p: 4, maxWidth: 400, mx: 'auto', mt: 4 }}>
      <Typography variant="h5" component="h1" gutterBottom align="center">
        Login
      </Typography>
      <Typography variant="body2" color="text.secondary" align="center" sx={{ mb: 3 }}>
        Enter your password to access your journal
      </Typography>

      <Box component="form" onSubmit={handleSubmit} sx={{ mt: 2 }}>
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        <TextField
          fullWidth
          label="Password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          margin="normal"
          disabled={currentIsLoading}
          autoComplete="current-password"
          autoFocus
        />

        <Button
          type="submit"
          fullWidth
          variant="contained"
          sx={{ mt: 3, mb: 2 }}
          disabled={currentIsLoading}
        >
          {currentIsLoading ? (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <CircularProgress size={20} color="inherit" />
              Verifying...
            </Box>
          ) : (
            'Login'
          )}
        </Button>
      </Box>
    </Paper>
  );
};

