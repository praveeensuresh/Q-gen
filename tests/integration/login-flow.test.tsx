import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../../src/App';
import { authService } from '../../src/services/authService';
import { storageService } from '../../src/services/storageService';
import type { AuthData } from '../../src/types/AuthData';
import type { AppState } from '../../src/types/AppState';

// Mock the services
jest.mock('../../src/services/authService');
jest.mock('../../src/services/storageService');

const mockAuthService = authService as jest.Mocked<typeof authService>;
const mockStorageService = storageService as jest.Mocked<typeof storageService>;

describe('Login Flow Integration', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    // Clear localStorage mock
    (window.localStorage as any).clear?.();
  });

  it('should redirect to /login when app is initialized but not authenticated', async () => {
    mockAuthService.isInitialized.mockReturnValue(true);
    mockAuthService.checkAuthStatus.mockReturnValue(false);
    mockStorageService.getAppState.mockReturnValue({
      isAuthenticated: false,
      isInitialized: true,
      lastActivity: new Date().toISOString(),
    });
    mockStorageService.getAuthData.mockReturnValue({
      passwordHash: 'storedHash123',
      createdAt: '2025-01-01T00:00:00.000Z',
      updatedAt: '2025-01-01T00:00:00.000Z',
    });

    render(<App />);

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /login/i })).toBeInTheDocument();
    });
  });

  it('should complete login flow with correct password', async () => {
    const user = userEvent.setup();

    // Initial state: initialized but not authenticated
    mockAuthService.isInitialized.mockReturnValue(true);
    mockAuthService.checkAuthStatus.mockReturnValue(false);
    mockStorageService.getAppState.mockReturnValue({
      isAuthenticated: false,
      isInitialized: true,
      lastActivity: new Date().toISOString(),
    });
    mockStorageService.getAuthData.mockReturnValue({
      passwordHash: 'storedHash123',
      createdAt: '2025-01-01T00:00:00.000Z',
      updatedAt: '2025-01-01T00:00:00.000Z',
    });

    // Mock verifyPassword to return true and update state
    mockAuthService.verifyPassword.mockImplementation(async () => {
      mockAuthService.checkAuthStatus.mockReturnValue(true);
      mockStorageService.getAppState.mockReturnValue({
        isAuthenticated: true,
        isInitialized: true,
        lastActivity: new Date().toISOString(),
      });
      return true;
    });

    render(<App />);

    // Wait for login page to load
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /login/i })).toBeInTheDocument();
    });

    // Fill in password and submit
    const passwordField = screen.getByLabelText(/password/i);
    const submitButton = screen.getByRole('button', { name: /login/i });

    await user.type(passwordField, 'correctpassword');
    await user.click(submitButton);

    // Verify password was verified
    await waitFor(() => {
      expect(mockAuthService.verifyPassword).toHaveBeenCalledWith('correctpassword');
    });

    // Should redirect to main app after successful login
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /journal app/i })).toBeInTheDocument();
    }, { timeout: 3000 });
  });

  it('should display error for incorrect password', async () => {
    const user = userEvent.setup();

    // Initial state: initialized but not authenticated
    mockAuthService.isInitialized.mockReturnValue(true);
    mockAuthService.checkAuthStatus.mockReturnValue(false);
    mockStorageService.getAppState.mockReturnValue({
      isAuthenticated: false,
      isInitialized: true,
      lastActivity: new Date().toISOString(),
    });
    mockStorageService.getAuthData.mockReturnValue({
      passwordHash: 'storedHash123',
      createdAt: '2025-01-01T00:00:00.000Z',
      updatedAt: '2025-01-01T00:00:00.000Z',
    });

    // Mock verifyPassword to return false for incorrect password
    mockAuthService.verifyPassword.mockResolvedValue(false);

    render(<App />);

    // Wait for login page to load
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /login/i })).toBeInTheDocument();
    });

    // Fill in incorrect password and submit
    const passwordField = screen.getByLabelText(/password/i);
    const submitButton = screen.getByRole('button', { name: /login/i });

    await user.type(passwordField, 'wrongpassword');
    await user.click(submitButton);

    // Verify login was attempted
    await waitFor(() => {
      expect(mockAuthService.verifyPassword).toHaveBeenCalledWith('wrongpassword');
    });

    // Should still be on login page (not redirected to main app)
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /login/i })).toBeInTheDocument();
      expect(screen.queryByRole('heading', { name: /journal app/i })).not.toBeInTheDocument();
    });
  });

  it('should complete logout flow', async () => {
    const user = userEvent.setup();

    // Initial state: authenticated
    mockAuthService.isInitialized.mockReturnValue(true);
    mockAuthService.checkAuthStatus.mockReturnValue(true);
    mockStorageService.getAppState.mockReturnValue({
      isAuthenticated: true,
      isInitialized: true,
      lastActivity: new Date().toISOString(),
    });

    // Mock logout to update state
    mockAuthService.logout.mockImplementation(() => {
      mockAuthService.checkAuthStatus.mockReturnValue(false);
      mockStorageService.getAppState.mockReturnValue({
        isAuthenticated: false,
        isInitialized: true,
        lastActivity: new Date().toISOString(),
      });
    });

    render(<App />);

    // Wait for main app to load
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /journal app/i })).toBeInTheDocument();
    });

    // Click logout button
    const logoutButton = screen.getByRole('button', { name: /logout/i });
    await user.click(logoutButton);

    // Verify logout was called
    expect(mockAuthService.logout).toHaveBeenCalled();

    // Should redirect to login page
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /login/i })).toBeInTheDocument();
    }, { timeout: 3000 });
  });

  it('should redirect unauthenticated user from protected route to login', async () => {
    mockAuthService.isInitialized.mockReturnValue(true);
    mockAuthService.checkAuthStatus.mockReturnValue(false);
    mockStorageService.getAppState.mockReturnValue({
      isAuthenticated: false,
      isInitialized: true,
      lastActivity: new Date().toISOString(),
    });
    mockStorageService.getAuthData.mockReturnValue({
      passwordHash: 'storedHash123',
      createdAt: '2025-01-01T00:00:00.000Z',
      updatedAt: '2025-01-01T00:00:00.000Z',
    });

    render(<App />);

    // Should redirect to login, not show main app
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /login/i })).toBeInTheDocument();
    });

    expect(screen.queryByRole('heading', { name: /journal app/i })).not.toBeInTheDocument();
  });
});

