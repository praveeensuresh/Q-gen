import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BrowserRouter } from 'react-router-dom';
import App from '../../src/App';
import { authService } from '../../src/services/authService';
import { storageService } from '../../src/services/storageService';

// Mock the services
jest.mock('../../src/services/authService');
jest.mock('../../src/services/storageService');

const mockAuthService = authService as jest.Mocked<typeof authService>;
const mockStorageService = storageService as jest.Mocked<typeof storageService>;

describe('Password Setup Flow Integration', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    // Clear localStorage mock
    (window.localStorage as any).clear?.();
  });

  it('should redirect to /setup when app is not initialized', async () => {
    mockAuthService.isInitialized.mockReturnValue(false);
    mockStorageService.getAppState.mockReturnValue({
      isAuthenticated: false,
      isInitialized: false,
      lastActivity: new Date().toISOString(),
    });

    render(
      <BrowserRouter>
        <App />
      </BrowserRouter>
    );

    await waitFor(() => {
      expect(screen.getByText(/set up password/i)).toBeInTheDocument();
    });
  });

  it('should complete password setup flow', async () => {
    const user = userEvent.setup();

    // Initial state: not initialized
    mockAuthService.isInitialized.mockReturnValue(false);
    mockStorageService.getAppState.mockReturnValue({
      isAuthenticated: false,
      isInitialized: false,
      lastActivity: new Date().toISOString(),
    });

    // Mock setPassword to update state
    mockAuthService.setPassword.mockImplementation(async () => {
      mockAuthService.isInitialized.mockReturnValue(true);
      mockStorageService.getAppState.mockReturnValue({
        isAuthenticated: true,
        isInitialized: true,
        lastActivity: new Date().toISOString(),
      });
    });

    render(
      <BrowserRouter>
        <App />
      </BrowserRouter>
    );

    // Wait for setup page to load
    await waitFor(() => {
      expect(screen.getByText(/set up password/i)).toBeInTheDocument();
    });

    // Fill in password form
    const passwordField = screen.getByLabelText(/^password$/i);
    const confirmPasswordField = screen.getByLabelText(/confirm password/i);
    const submitButton = screen.getByRole('button', { name: /set password/i });

    await user.type(passwordField, 'password123');
    await user.type(confirmPasswordField, 'password123');
    await user.click(submitButton);

    // Verify password was set
    await waitFor(() => {
      expect(mockAuthService.setPassword).toHaveBeenCalledWith('password123');
    });
  });

  it('should redirect to main app if already initialized', async () => {
    mockAuthService.isInitialized.mockReturnValue(true);
    mockStorageService.getAppState.mockReturnValue({
      isAuthenticated: true,
      isInitialized: true,
      lastActivity: new Date().toISOString(),
    });

    render(
      <BrowserRouter>
        <App />
      </BrowserRouter>
    );

    await waitFor(() => {
      expect(screen.getByText(/journal app/i)).toBeInTheDocument();
    });

    expect(screen.queryByText(/set up password/i)).not.toBeInTheDocument();
  });
});

