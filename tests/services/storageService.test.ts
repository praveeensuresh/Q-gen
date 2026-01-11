import { storageService } from '../../src/services/storageService';
import type { AuthData } from '../../src/types/AuthData';
import type { AppState } from '../../src/types/AppState';
import type { JournalEntry } from '../../src/types/JournalEntry';

// Mock localStorage
const localStorageMock = (() => {
  let store: Record<string, string> = {};

  return {
    getItem: jest.fn((key: string) => store[key] || null),
    setItem: jest.fn((key: string, value: string) => {
      store[key] = value.toString();
    }),
    removeItem: jest.fn((key: string) => {
      delete store[key];
    }),
    clear: jest.fn(() => {
      store = {};
    }),
  };
})();

Object.defineProperty(window, 'localStorage', {
  value: localStorageMock,
});

describe('storageService', () => {
  beforeEach(() => {
    localStorageMock.clear();
    jest.clearAllMocks();
  });

  describe('getAuthData', () => {
    it('should return null when auth_data does not exist', () => {
      const result = storageService.getAuthData();
      expect(result).toBeNull();
    });

    it('should return AuthData when it exists', () => {
      const authData: AuthData = {
        passwordHash: 'abc123',
        createdAt: '2025-01-01T00:00:00.000Z',
        updatedAt: '2025-01-01T00:00:00.000Z',
      };

      localStorageMock.setItem('auth_data', JSON.stringify(authData));

      const result = storageService.getAuthData();
      expect(result).toEqual(authData);
    });

    it('should return null when localStorage value is invalid JSON', () => {
      localStorageMock.setItem('auth_data', 'invalid json');

      // Mock console.error to avoid noise in test output
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();

      const result = storageService.getAuthData();
      expect(result).toBeNull();

      consoleSpy.mockRestore();
    });
  });

  describe('saveAuthData', () => {
    it('should save AuthData to localStorage', () => {
      const authData: AuthData = {
        passwordHash: 'abc123',
        createdAt: '2025-01-01T00:00:00.000Z',
        updatedAt: '2025-01-01T00:00:00.000Z',
      };

      storageService.saveAuthData(authData);

      expect(localStorageMock.setItem).toHaveBeenCalledWith(
        'auth_data',
        JSON.stringify(authData)
      );
    });
  });

  describe('getAppState', () => {
    it('should return default AppState when app_state does not exist', () => {
      const result = storageService.getAppState();

      expect(result).toEqual({
        isAuthenticated: false,
        isInitialized: false,
        lastActivity: expect.any(String),
      });
      expect(new Date(result.lastActivity).getTime()).toBeLessThanOrEqual(
        Date.now()
      );
    });

    it('should return AppState when it exists', () => {
      const appState: AppState = {
        isAuthenticated: true,
        isInitialized: true,
        lastActivity: '2025-01-01T00:00:00.000Z',
      };

      localStorageMock.setItem('app_state', JSON.stringify(appState));

      const result = storageService.getAppState();
      expect(result).toEqual(appState);
    });

    it('should return default AppState when localStorage value is invalid JSON', () => {
      localStorageMock.setItem('app_state', 'invalid json');

      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();

      const result = storageService.getAppState();

      expect(result).toEqual({
        isAuthenticated: false,
        isInitialized: false,
        lastActivity: expect.any(String),
      });

      consoleSpy.mockRestore();
    });
  });

  describe('saveAppState', () => {
    it('should save AppState to localStorage', () => {
      const appState: AppState = {
        isAuthenticated: true,
        isInitialized: true,
        lastActivity: '2025-01-01T00:00:00.000Z',
      };

      storageService.saveAppState(appState);

      expect(localStorageMock.setItem).toHaveBeenCalledWith(
        'app_state',
        JSON.stringify(appState)
      );
    });
  });

  describe('getEntries', () => {
    it('should return empty array when journal_entries does not exist', () => {
      const result = storageService.getEntries();
      expect(result).toEqual([]);
    });

    it('should return JournalEntry array when entries exist', () => {
      const entries: JournalEntry[] = [
        {
          id: 'test-id-1',
          content: 'Test entry 1',
          createdAt: '2025-01-27T10:30:00Z',
          updatedAt: '2025-01-27T10:30:00Z',
          date: '2025-01-27',
          time: '10:30',
        },
        {
          id: 'test-id-2',
          content: 'Test entry 2',
          createdAt: '2025-01-27T11:00:00Z',
          updatedAt: '2025-01-27T11:00:00Z',
          date: '2025-01-27',
          time: '11:00',
        },
      ];

      localStorageMock.setItem('journal_entries', JSON.stringify(entries));

      const result = storageService.getEntries();
      expect(result).toEqual(entries);
    });

    it('should return empty array when localStorage value is invalid JSON', () => {
      localStorageMock.setItem('journal_entries', 'invalid json');

      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();

      const result = storageService.getEntries();
      expect(result).toEqual([]);

      consoleSpy.mockRestore();
    });
  });

  describe('saveEntries', () => {
    it('should save JournalEntry array to localStorage', () => {
      const entries: JournalEntry[] = [
        {
          id: 'test-id-1',
          content: 'Test entry',
          createdAt: '2025-01-27T10:30:00Z',
          updatedAt: '2025-01-27T10:30:00Z',
          date: '2025-01-27',
          time: '10:30',
        },
      ];

      storageService.saveEntries(entries);

      expect(localStorageMock.setItem).toHaveBeenCalledWith(
        'journal_entries',
        JSON.stringify(entries)
      );
    });

    it('should handle QuotaExceededError gracefully', () => {
      const entries: JournalEntry[] = [
        {
          id: 'test-id-1',
          content: 'Test entry',
          createdAt: '2025-01-27T10:30:00Z',
          updatedAt: '2025-01-27T10:30:00Z',
          date: '2025-01-27',
          time: '10:30',
        },
      ];

      const quotaError = new Error('Quota exceeded');
      quotaError.name = 'QuotaExceededError';
      localStorageMock.setItem.mockImplementationOnce(() => {
        throw quotaError;
      });

      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();

      expect(() => storageService.saveEntries(entries)).toThrow(
        'Storage quota exceeded. Please delete some entries.'
      );

      consoleSpy.mockRestore();
    });

    it('should handle other errors gracefully', () => {
      const entries: JournalEntry[] = [
        {
          id: 'test-id-1',
          content: 'Test entry',
          createdAt: '2025-01-27T10:30:00Z',
          updatedAt: '2025-01-27T10:30:00Z',
          date: '2025-01-27',
          time: '10:30',
        },
      ];

      const error = new Error('Storage error');
      localStorageMock.setItem.mockImplementationOnce(() => {
        throw error;
      });

      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();

      expect(() => storageService.saveEntries(entries)).toThrow(
        'Failed to save journal entries'
      );

      consoleSpy.mockRestore();
    });
  });
});

