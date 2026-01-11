import { hashPassword } from '../utils/cryptoUtils';
import { storageService } from './storageService';
import type { AuthData } from '../types/AuthData';
import type { AppState } from '../types/AppState';

/**
 * Authentication service for managing password setup and authentication state
 */
export const authService = {
  /**
   * Check if the application has been initialized (password exists)
   * @returns true if password has been set, false otherwise
   */
  isInitialized(): boolean {
    const authData = storageService.getAuthData();
    return authData !== null;
  },

  /**
   * Set initial password and initialize authentication
   * @param password - Plain text password to set
   * @throws Error if password hashing fails
   */
  async setPassword(password: string): Promise<void> {
    try {
      // Hash the password
      const passwordHash = await hashPassword(password);

      // Create AuthData object with current timestamp
      const now = new Date().toISOString();
      const authData: AuthData = {
        passwordHash,
        createdAt: now,
        updatedAt: now,
      };

      // Save AuthData to localStorage
      storageService.saveAuthData(authData);

      // Update AppState
      const appState: AppState = {
        isAuthenticated: true,
        isInitialized: true,
        lastActivity: now,
      };

      // Save updated AppState to localStorage
      storageService.saveAppState(appState);
    } catch (error) {
      console.error('Error setting password:', error);
      throw error;
    }
  },

  /**
   * Verify password against stored password hash
   * @param password - Plain text password to verify
   * @returns Promise resolving to true if password matches, false otherwise
   * @throws Error if AuthData doesn't exist or hashing fails
   */
  async verifyPassword(password: string): Promise<boolean> {
    try {
      // Retrieve AuthData from localStorage
      const authData = storageService.getAuthData();
      if (!authData) {
        return false;
      }

      // Hash the entered password
      const enteredPasswordHash = await hashPassword(password);

      // Compare hashed password with stored passwordHash
      const passwordsMatch = enteredPasswordHash === authData.passwordHash;

      if (passwordsMatch) {
        // Update AppState with authentication success
        const now = new Date().toISOString();
        const appState: AppState = {
          isAuthenticated: true,
          isInitialized: true,
          lastActivity: now,
        };

        // Save updated AppState to localStorage
        storageService.saveAppState(appState);
      }

      return passwordsMatch;
    } catch (error) {
      console.error('Error verifying password:', error);
      throw error;
    }
  },

  /**
   * Check current authentication status
   * @returns true if user is authenticated, false otherwise
   */
  checkAuthStatus(): boolean {
    try {
      const appState = storageService.getAppState();
      return appState.isAuthenticated === true;
    } catch (error) {
      console.error('Error checking auth status:', error);
      return false;
    }
  },

  /**
   * Logout user by clearing authentication state
   * Does NOT clear AuthData (password remains stored)
   */
  logout(): void {
    try {
      const now = new Date().toISOString();
      const appState: AppState = {
        isAuthenticated: false,
        isInitialized: true, // Keep initialized state
        lastActivity: now,
      };

      // Save updated AppState to localStorage
      storageService.saveAppState(appState);
    } catch (error) {
      console.error('Error during logout:', error);
      throw error;
    }
  },

  /**
   * Change user password after verifying old password
   * @param oldPassword - Current password to verify
   * @param newPassword - New password to set
   * @throws Error if old password is incorrect, AuthData doesn't exist, or hashing fails
   */
  async changePassword(oldPassword: string, newPassword: string): Promise<void> {
    try {
      // Verify old password
      const isOldPasswordCorrect = await this.verifyPassword(oldPassword);
      if (!isOldPasswordCorrect) {
        throw new Error('Current password is incorrect');
      }

      // Retrieve existing AuthData
      const authData = storageService.getAuthData();
      if (!authData) {
        throw new Error('Authentication data not found');
      }

      // Hash new password
      const newPasswordHash = await hashPassword(newPassword);

      // Update AuthData with new password hash and updated timestamp
      // Preserve createdAt timestamp
      const now = new Date().toISOString();
      const updatedAuthData: AuthData = {
        passwordHash: newPasswordHash,
        createdAt: authData.createdAt, // Preserve original creation date
        updatedAt: now, // Update timestamp
      };

      // Save updated AuthData to localStorage
      storageService.saveAuthData(updatedAuthData);

      // Do NOT modify AppState - user remains authenticated
    } catch (error) {
      console.error('Error changing password:', error);
      throw error;
    }
  },
};

