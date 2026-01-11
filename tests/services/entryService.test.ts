import { entryService } from '../../src/services/entryService';
import { storageService } from '../../src/services/storageService';
import { getCurrentDate, getCurrentTime, getCurrentISOString } from '../../src/utils/dateUtils';
import type { JournalEntry } from '../../src/types/JournalEntry';

// Mock dependencies
jest.mock('../../src/services/storageService');
jest.mock('../../src/utils/dateUtils');

// Mock crypto.randomUUID
const mockUUID = 'test-uuid-12345';
global.crypto = {
  ...global.crypto,
  randomUUID: jest.fn(() => mockUUID),
} as any;

describe('entryService', () => {
  const mockGetEntries = storageService.getEntries as jest.MockedFunction<
    typeof storageService.getEntries
  >;
  const mockSaveEntries = storageService.saveEntries as jest.MockedFunction<
    typeof storageService.saveEntries
  >;
  const mockGetCurrentDate = getCurrentDate as jest.MockedFunction<typeof getCurrentDate>;
  const mockGetCurrentTime = getCurrentTime as jest.MockedFunction<typeof getCurrentTime>;
  const mockGetCurrentISOString = getCurrentISOString as jest.MockedFunction<
    typeof getCurrentISOString
  >;

  beforeEach(() => {
    jest.clearAllMocks();
    mockGetCurrentDate.mockReturnValue('2025-01-27');
    mockGetCurrentTime.mockReturnValue('10:30');
    mockGetCurrentISOString.mockReturnValue('2025-01-27T10:30:00.000Z');
    mockGetEntries.mockReturnValue([]);
  });

  describe('createEntry', () => {
    it('should generate UUID for id field', () => {
      entryService.createEntry('Test content');

      expect(global.crypto.randomUUID).toHaveBeenCalled();
    });

    it('should capture current date in YYYY-MM-DD format', () => {
      entryService.createEntry('Test content');

      expect(mockGetCurrentDate).toHaveBeenCalled();
      expect(mockGetCurrentDate).toHaveReturnedWith('2025-01-27');
    });

    it('should capture current time in HH:mm format', () => {
      entryService.createEntry('Test content');

      expect(mockGetCurrentTime).toHaveBeenCalled();
      expect(mockGetCurrentTime).toHaveReturnedWith('10:30');
    });

    it('should set createdAt and updatedAt to current ISO datetime', () => {
      entryService.createEntry('Test content');

      expect(mockGetCurrentISOString).toHaveBeenCalled();
      expect(mockGetCurrentISOString).toHaveReturnedWith('2025-01-27T10:30:00.000Z');
    });

    it('should create correct JournalEntry structure', () => {
      const entry = entryService.createEntry('Test content');

      expect(entry).toEqual({
        id: mockUUID,
        content: 'Test content',
        createdAt: '2025-01-27T10:30:00.000Z',
        updatedAt: '2025-01-27T10:30:00.000Z',
        date: '2025-01-27',
        time: '10:30',
      });
    });

    it('should save to localStorage via Storage Service', () => {
      entryService.createEntry('Test content');

      expect(mockGetEntries).toHaveBeenCalled();
      expect(mockSaveEntries).toHaveBeenCalledWith([
        expect.objectContaining({
          id: mockUUID,
          content: 'Test content',
        }),
      ]);
    });

    it('should add entry to beginning of array (newest first)', () => {
      const existingEntries: JournalEntry[] = [
        {
          id: 'existing-id-1',
          content: 'Existing entry 1',
          createdAt: '2025-01-27T09:00:00.000Z',
          updatedAt: '2025-01-27T09:00:00.000Z',
          date: '2025-01-27',
          time: '09:00',
        },
        {
          id: 'existing-id-2',
          content: 'Existing entry 2',
          createdAt: '2025-01-27T08:00:00.000Z',
          updatedAt: '2025-01-27T08:00:00.000Z',
          date: '2025-01-27',
          time: '08:00',
        },
      ];

      mockGetEntries.mockReturnValue(existingEntries);

      entryService.createEntry('New entry');

      expect(mockSaveEntries).toHaveBeenCalledWith([
        expect.objectContaining({
          id: mockUUID,
          content: 'New entry',
        }),
        ...existingEntries,
      ]);
    });

    it('should trim content before saving', () => {
      const entry = entryService.createEntry('  Test content with spaces  ');

      expect(entry.content).toBe('Test content with spaces');
    });

    it('should throw error for empty content', () => {
      expect(() => entryService.createEntry('')).toThrow('Entry content cannot be empty');
      expect(() => entryService.createEntry('   ')).toThrow('Entry content cannot be empty');
    });

    it('should return created JournalEntry object', () => {
      const entry = entryService.createEntry('Test content');

      expect(entry).toBeDefined();
      expect(entry.id).toBe(mockUUID);
      expect(entry.content).toBe('Test content');
      expect(entry.date).toBe('2025-01-27');
      expect(entry.time).toBe('10:30');
      expect(entry.createdAt).toBe('2025-01-27T10:30:00.000Z');
      expect(entry.updatedAt).toBe('2025-01-27T10:30:00.000Z');
    });
  });

  describe('getAllEntries', () => {
    it('should return empty array if no entries exist', () => {
      mockGetEntries.mockReturnValue([]);

      const entries = entryService.getAllEntries();

      expect(entries).toEqual([]);
      expect(mockGetEntries).toHaveBeenCalled();
    });

    it('should return entries sorted by createdAt descending (newest first)', () => {
      const entries: JournalEntry[] = [
        {
          id: 'id-1',
          content: 'Oldest entry',
          createdAt: '2025-01-27T08:00:00.000Z',
          updatedAt: '2025-01-27T08:00:00.000Z',
          date: '2025-01-27',
          time: '08:00',
        },
        {
          id: 'id-2',
          content: 'Newest entry',
          createdAt: '2025-01-27T10:00:00.000Z',
          updatedAt: '2025-01-27T10:00:00.000Z',
          date: '2025-01-27',
          time: '10:00',
        },
        {
          id: 'id-3',
          content: 'Middle entry',
          createdAt: '2025-01-27T09:00:00.000Z',
          updatedAt: '2025-01-27T09:00:00.000Z',
          date: '2025-01-27',
          time: '09:00',
        },
      ];

      mockGetEntries.mockReturnValue(entries);

      const sortedEntries = entryService.getAllEntries();

      expect(sortedEntries).toHaveLength(3);
      expect(sortedEntries[0].id).toBe('id-2'); // Newest first
      expect(sortedEntries[1].id).toBe('id-3'); // Middle
      expect(sortedEntries[2].id).toBe('id-1'); // Oldest last
    });

    it('should handle single entry correctly', () => {
      const singleEntry: JournalEntry[] = [
        {
          id: 'id-1',
          content: 'Single entry',
          createdAt: '2025-01-27T10:00:00.000Z',
          updatedAt: '2025-01-27T10:00:00.000Z',
          date: '2025-01-27',
          time: '10:00',
        },
      ];

      mockGetEntries.mockReturnValue(singleEntry);

      const entries = entryService.getAllEntries();

      expect(entries).toHaveLength(1);
      expect(entries[0].id).toBe('id-1');
    });

    it('should handle multiple entries with correct sorting order', () => {
      const entries: JournalEntry[] = [
        {
          id: 'id-1',
          content: 'Entry 1',
          createdAt: '2025-01-27T07:00:00.000Z',
          updatedAt: '2025-01-27T07:00:00.000Z',
          date: '2025-01-27',
          time: '07:00',
        },
        {
          id: 'id-2',
          content: 'Entry 2',
          createdAt: '2025-01-27T11:00:00.000Z',
          updatedAt: '2025-01-27T11:00:00.000Z',
          date: '2025-01-27',
          time: '11:00',
        },
        {
          id: 'id-3',
          content: 'Entry 3',
          createdAt: '2025-01-27T09:00:00.000Z',
          updatedAt: '2025-01-27T09:00:00.000Z',
          date: '2025-01-27',
          time: '09:00',
        },
        {
          id: 'id-4',
          content: 'Entry 4',
          createdAt: '2025-01-27T12:00:00.000Z',
          updatedAt: '2025-01-27T12:00:00.000Z',
          date: '2025-01-27',
          time: '12:00',
        },
      ];

      mockGetEntries.mockReturnValue(entries);

      const sortedEntries = entryService.getAllEntries();

      expect(sortedEntries).toHaveLength(4);
      // Should be sorted newest first: 12:00, 11:00, 09:00, 07:00
      expect(sortedEntries[0].id).toBe('id-4');
      expect(sortedEntries[1].id).toBe('id-2');
      expect(sortedEntries[2].id).toBe('id-3');
      expect(sortedEntries[3].id).toBe('id-1');
    });
  });

  describe('getEntryById', () => {
    it('should return correct entry when found', () => {
      const entries: JournalEntry[] = [
        {
          id: 'id-1',
          content: 'Entry 1',
          createdAt: '2025-01-27T08:00:00.000Z',
          updatedAt: '2025-01-27T08:00:00.000Z',
          date: '2025-01-27',
          time: '08:00',
        },
        {
          id: 'id-2',
          content: 'Entry 2',
          createdAt: '2025-01-27T09:00:00.000Z',
          updatedAt: '2025-01-27T09:00:00.000Z',
          date: '2025-01-27',
          time: '09:00',
        },
      ];

      mockGetEntries.mockReturnValue(entries);

      const entry = entryService.getEntryById('id-2');

      expect(entry).not.toBeNull();
      expect(entry?.id).toBe('id-2');
      expect(entry?.content).toBe('Entry 2');
      expect(mockGetEntries).toHaveBeenCalled();
    });

    it('should return null when entry not found', () => {
      const entries: JournalEntry[] = [
        {
          id: 'id-1',
          content: 'Entry 1',
          createdAt: '2025-01-27T08:00:00.000Z',
          updatedAt: '2025-01-27T08:00:00.000Z',
          date: '2025-01-27',
          time: '08:00',
        },
      ];

      mockGetEntries.mockReturnValue(entries);

      const entry = entryService.getEntryById('non-existent-id');

      expect(entry).toBeNull();
      expect(mockGetEntries).toHaveBeenCalled();
    });

    it('should handle empty entries array', () => {
      mockGetEntries.mockReturnValue([]);

      const entry = entryService.getEntryById('any-id');

      expect(entry).toBeNull();
      expect(mockGetEntries).toHaveBeenCalled();
    });
  });

  describe('updateEntry', () => {
    const existingEntry: JournalEntry = {
      id: 'test-id-123',
      content: 'Original content',
      createdAt: '2025-01-27T08:00:00.000Z',
      updatedAt: '2025-01-27T08:00:00.000Z',
      date: '2025-01-27',
      time: '08:00',
    };

    beforeEach(() => {
      mockGetCurrentISOString.mockReturnValue('2025-01-27T15:30:00.000Z');
    });

    it('should update content correctly', () => {
      const entries: JournalEntry[] = [existingEntry];
      mockGetEntries.mockReturnValue(entries);

      const updatedEntry = entryService.updateEntry('test-id-123', 'Updated content');

      expect(updatedEntry.content).toBe('Updated content');
      expect(mockSaveEntries).toHaveBeenCalled();
    });

    it('should update updatedAt timestamp', () => {
      const entries: JournalEntry[] = [existingEntry];
      mockGetEntries.mockReturnValue(entries);

      const updatedEntry = entryService.updateEntry('test-id-123', 'Updated content');

      expect(updatedEntry.updatedAt).toBe('2025-01-27T15:30:00.000Z');
      expect(mockGetCurrentISOString).toHaveBeenCalled();
      expect(mockSaveEntries).toHaveBeenCalled();
    });

    it('should preserve id, createdAt, date, time fields', () => {
      const entries: JournalEntry[] = [existingEntry];
      mockGetEntries.mockReturnValue(entries);

      const updatedEntry = entryService.updateEntry('test-id-123', 'Updated content');

      expect(updatedEntry.id).toBe('test-id-123');
      expect(updatedEntry.createdAt).toBe('2025-01-27T08:00:00.000Z');
      expect(updatedEntry.date).toBe('2025-01-27');
      expect(updatedEntry.time).toBe('08:00');
      expect(mockSaveEntries).toHaveBeenCalled();
    });

    it('should throw error if entry not found', () => {
      mockGetEntries.mockReturnValue([]);

      expect(() => {
        entryService.updateEntry('non-existent-id', 'Updated content');
      }).toThrow('Entry with id non-existent-id not found');

      expect(mockSaveEntries).not.toHaveBeenCalled();
    });

    it('should throw error for empty content', () => {
      const entries: JournalEntry[] = [existingEntry];
      mockGetEntries.mockReturnValue(entries);

      expect(() => {
        entryService.updateEntry('test-id-123', '');
      }).toThrow('Entry content cannot be empty');

      expect(() => {
        entryService.updateEntry('test-id-123', '   ');
      }).toThrow('Entry content cannot be empty');

      expect(mockSaveEntries).not.toHaveBeenCalled();
    });

    it('should trim content before updating', () => {
      const entries: JournalEntry[] = [existingEntry];
      mockGetEntries.mockReturnValue(entries);

      const updatedEntry = entryService.updateEntry('test-id-123', '  Updated content  ');

      expect(updatedEntry.content).toBe('Updated content');
      expect(mockSaveEntries).toHaveBeenCalled();
    });

    it('should update entry in array correctly', () => {
      const entry1: JournalEntry = {
        id: 'id-1',
        content: 'Entry 1',
        createdAt: '2025-01-27T08:00:00.000Z',
        updatedAt: '2025-01-27T08:00:00.000Z',
        date: '2025-01-27',
        time: '08:00',
      };
      const entry2: JournalEntry = {
        id: 'id-2',
        content: 'Entry 2',
        createdAt: '2025-01-27T09:00:00.000Z',
        updatedAt: '2025-01-27T09:00:00.000Z',
        date: '2025-01-27',
        time: '09:00',
      };
      const entries: JournalEntry[] = [entry1, entry2];
      mockGetEntries.mockReturnValue(entries);

      const updatedEntry = entryService.updateEntry('id-2', 'Updated Entry 2');

      expect(updatedEntry.id).toBe('id-2');
      expect(updatedEntry.content).toBe('Updated Entry 2');
      expect(mockSaveEntries).toHaveBeenCalledWith([
        entry1,
        expect.objectContaining({
          id: 'id-2',
          content: 'Updated Entry 2',
        }),
      ]);
    });

    it('should return updated JournalEntry object', () => {
      const entries: JournalEntry[] = [existingEntry];
      mockGetEntries.mockReturnValue(entries);

      const updatedEntry = entryService.updateEntry('test-id-123', 'Updated content');

      expect(updatedEntry).toBeDefined();
      expect(updatedEntry.id).toBe('test-id-123');
      expect(updatedEntry.content).toBe('Updated content');
      expect(updatedEntry.updatedAt).toBe('2025-01-27T15:30:00.000Z');
    });
  });
});

