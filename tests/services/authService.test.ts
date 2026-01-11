import { authService } from '../../src/services/authService';
import { storageService } from '../../src/services/storageService';
import { hashPassword } from '../../src/utils/cryptoUtils';
import type { AuthData } from '../../src/types/AuthData';
import type { AppState } from '../../src/types/AppState';

// Mock dependencies
jest.mock('../../src/services/storageService');
jest.mock('../../src/utils/cryptoUtils');

const mockStorageService = storageService as jest.Mocked<typeof storageService>;
const mockHashPassword = hashPassword as jest.MockedFunction<typeof hashPassword>;

describe('authService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockStorageService.getAuthData.mockReturnValue(null);
    mockStorageService.getAppState.mockReturnValue({
      isAuthenticated: false,
      isInitialized: false,
      lastActivity: new Date().toISOString(),
    });
  });

  describe('isInitialized', () => {
    it('should return false when no auth data exists', () => {
      mockStorageService.getAuthData.mockReturnValue(null);

      const result = authService.isInitialized();

      expect(result).toBe(false);
      expect(mockStorageService.getAuthData).toHaveBeenCalled();
    });

    it('should return true when auth data exists', () => {
      const authData: AuthData = {
        passwordHash: 'abc123',
        createdAt: '2025-01-01T00:00:00.000Z',
        updatedAt: '2025-01-01T00:00:00.000Z',
      };

      mockStorageService.getAuthData.mockReturnValue(authData);

      const result = authService.isInitialized();

      expect(result).toBe(true);
    });
  });

  describe('setPassword', () => {
    it('should hash password and save AuthData and AppState', async () => {
      const password = 'testPassword123';
      const hashedPassword = 'hashedPassword123';
      const mockTimestamp = '2025-01-01T00:00:00.000Z';

      mockHashPassword.mockResolvedValue(hashedPassword);
      jest.spyOn(Date.prototype, 'toISOString').mockReturnValue(mockTimestamp);

      await authService.setPassword(password);

      // Verify password was hashed
      expect(mockHashPassword).toHaveBeenCalledWith(password);

      // Verify AuthData was saved
      expect(mockStorageService.saveAuthData).toHaveBeenCalledWith({
        passwordHash: hashedPassword,
        createdAt: mockTimestamp,
        updatedAt: mockTimestamp,
      });

      // Verify AppState was saved
      expect(mockStorageService.saveAppState).toHaveBeenCalledWith({
        isAuthenticated: true,
        isInitialized: true,
        lastActivity: mockTimestamp,
      });
    });

    it('should throw error if password hashing fails', async () => {
      const password = 'testPassword123';
      const error = new Error('Hashing failed');

      mockHashPassword.mockRejectedValue(error);

      await expect(authService.setPassword(password)).rejects.toThrow(
        'Hashing failed'
      );

      expect(mockStorageService.saveAuthData).not.toHaveBeenCalled();
      expect(mockStorageService.saveAppState).not.toHaveBeenCalled();
    });
  });

  describe('verifyPassword', () => {
    it('should return true and update AppState when password is correct', async () => {
      const password = 'testPassword123';
      const storedHash = 'storedHash123';
      const mockTimestamp = '2025-01-01T00:00:00.000Z';

      const authData: AuthData = {
        passwordHash: storedHash,
        createdAt: '2025-01-01T00:00:00.000Z',
        updatedAt: '2025-01-01T00:00:00.000Z',
      };

      mockStorageService.getAuthData.mockReturnValue(authData);
      mockHashPassword.mockResolvedValue(storedHash);
      jest.spyOn(Date.prototype, 'toISOString').mockReturnValue(mockTimestamp);

      const result = await authService.verifyPassword(password);

      expect(result).toBe(true);
      expect(mockHashPassword).toHaveBeenCalledWith(password);
      expect(mockStorageService.saveAppState).toHaveBeenCalledWith({
        isAuthenticated: true,
        isInitialized: true,
        lastActivity: mockTimestamp,
      });
    });

    it('should return false and not update AppState when password is incorrect', async () => {
      const password = 'wrongPassword';
      const storedHash = 'storedHash123';
      const enteredHash = 'differentHash456';

      const authData: AuthData = {
        passwordHash: storedHash,
        createdAt: '2025-01-01T00:00:00.000Z',
        updatedAt: '2025-01-01T00:00:00.000Z',
      };

      mockStorageService.getAuthData.mockReturnValue(authData);
      mockHashPassword.mockResolvedValue(enteredHash);

      const result = await authService.verifyPassword(password);

      expect(result).toBe(false);
      expect(mockHashPassword).toHaveBeenCalledWith(password);
      expect(mockStorageService.saveAppState).not.toHaveBeenCalled();
    });

    it('should return false when AuthData does not exist', async () => {
      const password = 'testPassword123';

      mockStorageService.getAuthData.mockReturnValue(null);

      const result = await authService.verifyPassword(password);

      expect(result).toBe(false);
      expect(mockHashPassword).not.toHaveBeenCalled();
      expect(mockStorageService.saveAppState).not.toHaveBeenCalled();
    });

    it('should throw error if password hashing fails', async () => {
      const password = 'testPassword123';
      const error = new Error('Hashing failed');

      const authData: AuthData = {
        passwordHash: 'storedHash123',
        createdAt: '2025-01-01T00:00:00.000Z',
        updatedAt: '2025-01-01T00:00:00.000Z',
      };

      mockStorageService.getAuthData.mockReturnValue(authData);
      mockHashPassword.mockRejectedValue(error);

      await expect(authService.verifyPassword(password)).rejects.toThrow(
        'Hashing failed'
      );
    });
  });

  describe('checkAuthStatus', () => {
    it('should return true when user is authenticated', () => {
      mockStorageService.getAppState.mockReturnValue({
        isAuthenticated: true,
        isInitialized: true,
        lastActivity: '2025-01-01T00:00:00.000Z',
      });

      const result = authService.checkAuthStatus();

      expect(result).toBe(true);
      expect(mockStorageService.getAppState).toHaveBeenCalled();
    });

    it('should return false when user is not authenticated', () => {
      mockStorageService.getAppState.mockReturnValue({
        isAuthenticated: false,
        isInitialized: true,
        lastActivity: '2025-01-01T00:00:00.000Z',
      });

      const result = authService.checkAuthStatus();

      expect(result).toBe(false);
    });

    it('should return false when AppState read fails', () => {
      mockStorageService.getAppState.mockImplementation(() => {
        throw new Error('Storage error');
      });

      const result = authService.checkAuthStatus();

      expect(result).toBe(false);
    });
  });

  describe('logout', () => {
    it('should clear authentication state and update lastActivity', () => {
      const mockTimestamp = '2025-01-01T00:00:00.000Z';
      jest.spyOn(Date.prototype, 'toISOString').mockReturnValue(mockTimestamp);

      authService.logout();

      expect(mockStorageService.saveAppState).toHaveBeenCalledWith({
        isAuthenticated: false,
        isInitialized: true,
        lastActivity: mockTimestamp,
      });
    });

    it('should throw error if saveAppState fails', () => {
      const error = new Error('Storage error');
      mockStorageService.saveAppState.mockImplementation(() => {
        throw error;
      });

      expect(() => authService.logout()).toThrow('Storage error');
    });
  });

  describe('changePassword', () => {
    const oldPassword = 'oldPassword123';
    const newPassword = 'newPassword456';
    const oldPasswordHash = 'oldHash123';
    const newPasswordHash = 'newHash456';
    const createdAt = '2025-01-01T00:00:00.000Z';
    const updatedAt = '2025-01-01T00:00:00.000Z';

    beforeEach(() => {
      const authData: AuthData = {
        passwordHash: oldPasswordHash,
        createdAt,
        updatedAt,
      };
      mockStorageService.getAuthData.mockReturnValue(authData);
    });

    it('should update passwordHash and updatedAt when old password is correct', async () => {
      const newUpdatedAt = '2025-01-02T00:00:00.000Z';

      // Mock verifyPassword to return true (correct old password)
      jest.spyOn(authService, 'verifyPassword').mockResolvedValue(true);
      mockHashPassword.mockResolvedValue(newPasswordHash);
      jest.spyOn(Date.prototype, 'toISOString').mockReturnValue(newUpdatedAt);

      await authService.changePassword(oldPassword, newPassword);

      // Verify old password was checked
      expect(authService.verifyPassword).toHaveBeenCalledWith(oldPassword);

      // Verify new password was hashed
      expect(mockHashPassword).toHaveBeenCalledWith(newPassword);

      // Verify AuthData was updated correctly
      expect(mockStorageService.saveAuthData).toHaveBeenCalledWith({
        passwordHash: newPasswordHash,
        createdAt, // Preserved
        updatedAt: newUpdatedAt, // Updated
      });

      // Verify AppState was NOT modified (user remains authenticated)
      expect(mockStorageService.saveAppState).not.toHaveBeenCalled();
    });

    it('should throw error when old password is incorrect', async () => {
      // Mock verifyPassword to return false (incorrect old password)
      jest.spyOn(authService, 'verifyPassword').mockResolvedValue(false);

      await expect(
        authService.changePassword(oldPassword, newPassword)
      ).rejects.toThrow('Current password is incorrect');

      // Verify old password was checked
      expect(authService.verifyPassword).toHaveBeenCalledWith(oldPassword);

      // Verify new password was NOT hashed
      expect(mockHashPassword).not.toHaveBeenCalled();

      // Verify AuthData was NOT updated
      expect(mockStorageService.saveAuthData).not.toHaveBeenCalled();
    });

    it('should throw error when AuthData does not exist', async () => {
      mockStorageService.getAuthData.mockReturnValue(null);
      jest.spyOn(authService, 'verifyPassword').mockResolvedValue(true);

      await expect(
        authService.changePassword(oldPassword, newPassword)
      ).rejects.toThrow('Authentication data not found');

      // Verify AuthData was NOT updated
      expect(mockStorageService.saveAuthData).not.toHaveBeenCalled();
    });

    it('should preserve createdAt timestamp when updating password', async () => {
      const newUpdatedAt = '2025-01-02T00:00:00.000Z';
      const originalCreatedAt = '2024-12-01T00:00:00.000Z';

      const authData: AuthData = {
        passwordHash: oldPasswordHash,
        createdAt: originalCreatedAt,
        updatedAt,
      };
      mockStorageService.getAuthData.mockReturnValue(authData);

      jest.spyOn(authService, 'verifyPassword').mockResolvedValue(true);
      mockHashPassword.mockResolvedValue(newPasswordHash);
      jest.spyOn(Date.prototype, 'toISOString').mockReturnValue(newUpdatedAt);

      await authService.changePassword(oldPassword, newPassword);

      // Verify createdAt was preserved
      expect(mockStorageService.saveAuthData).toHaveBeenCalledWith({
        passwordHash: newPasswordHash,
        createdAt: originalCreatedAt, // Preserved
        updatedAt: newUpdatedAt, // Updated
      });
    });

    it('should throw error if new password hashing fails', async () => {
      const error = new Error('Hashing failed');

      jest.spyOn(authService, 'verifyPassword').mockResolvedValue(true);
      mockHashPassword.mockRejectedValue(error);

      await expect(
        authService.changePassword(oldPassword, newPassword)
      ).rejects.toThrow('Hashing failed');

      // Verify AuthData was NOT updated
      expect(mockStorageService.saveAuthData).not.toHaveBeenCalled();
    });

    it('should not modify AppState when password is changed', async () => {
      const newUpdatedAt = '2025-01-02T00:00:00.000Z';

      jest.spyOn(authService, 'verifyPassword').mockResolvedValue(true);
      mockHashPassword.mockResolvedValue(newPasswordHash);
      jest.spyOn(Date.prototype, 'toISOString').mockReturnValue(newUpdatedAt);

      await authService.changePassword(oldPassword, newPassword);

      // Verify AppState was NOT modified
      expect(mockStorageService.saveAppState).not.toHaveBeenCalled();
    });
  });
});

