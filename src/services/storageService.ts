import type { AuthData } from '../types/AuthData';
import type { AppState } from '../types/AppState';
import type { JournalEntry } from '../types/JournalEntry';

const AUTH_DATA_KEY = 'auth_data';
const APP_STATE_KEY = 'app_state';
const JOURNAL_ENTRIES_KEY = 'journal_entries';

/**
 * Storage service for managing localStorage operations
 */
export const storageService = {
  /**
   * Get authentication data from localStorage
   * @returns AuthData object or null if not found
   */
  getAuthData(): AuthData | null {
    try {
      const data = localStorage.getItem(AUTH_DATA_KEY);
      if (!data) {
        return null;
      }
      return JSON.parse(data) as AuthData;
    } catch (error) {
      console.error('Error reading auth data from localStorage:', error);
      return null;
    }
  },

  /**
   * Save authentication data to localStorage
   * @param authData - AuthData object to save
   */
  saveAuthData(authData: AuthData): void {
    try {
      localStorage.setItem(AUTH_DATA_KEY, JSON.stringify(authData));
    } catch (error) {
      console.error('Error saving auth data to localStorage:', error);
      throw new Error('Failed to save authentication data');
    }
  },

  /**
   * Get application state from localStorage
   * @returns AppState object with default values if not found
   */
  getAppState(): AppState {
    try {
      const data = localStorage.getItem(APP_STATE_KEY);
      if (!data) {
        // Return default state for first-time usage
        return {
          isAuthenticated: false,
          isInitialized: false,
          lastActivity: new Date().toISOString(),
        };
      }
      return JSON.parse(data) as AppState;
    } catch (error) {
      console.error('Error reading app state from localStorage:', error);
      // Return default state on error
      return {
        isAuthenticated: false,
        isInitialized: false,
        lastActivity: new Date().toISOString(),
      };
    }
  },

  /**
   * Save application state to localStorage
   * @param state - AppState object to save
   */
  saveAppState(state: AppState): void {
    try {
      localStorage.setItem(APP_STATE_KEY, JSON.stringify(state));
    } catch (error) {
      console.error('Error saving app state to localStorage:', error);
      throw new Error('Failed to save application state');
    }
  },

  /**
   * Get journal entries from localStorage
   * @returns Array of JournalEntry objects, empty array if none exist
   */
  getEntries(): JournalEntry[] {
    try {
      const data = localStorage.getItem(JOURNAL_ENTRIES_KEY);
      if (!data) {
        return [];
      }
      return JSON.parse(data) as JournalEntry[];
    } catch (error) {
      console.error('Error reading journal entries from localStorage:', error);
      return [];
    }
  },

  /**
   * Save journal entries to localStorage
   * @param entries - Array of JournalEntry objects to save
   */
  saveEntries(entries: JournalEntry[]): void {
    try {
      localStorage.setItem(JOURNAL_ENTRIES_KEY, JSON.stringify(entries));
    } catch (error) {
      console.error('Error saving journal entries to localStorage:', error);
      if (error instanceof Error && error.name === 'QuotaExceededError') {
        throw new Error('Storage quota exceeded. Please delete some entries.');
      }
      throw new Error('Failed to save journal entries');
    }
  },
};

