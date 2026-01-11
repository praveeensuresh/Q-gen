import { useState, useEffect, useCallback } from 'react';
import type { JournalEntry } from '../types/JournalEntry';
import { entryService } from '../services/entryService';

interface UseEntriesReturn {
  /** Array of journal entries sorted by createdAt descending (newest first) */
  entries: JournalEntry[];
  /** Create a new entry */
  createEntry: (content: string) => Promise<JournalEntry>;
  /** Update an existing entry */
  updateEntry: (id: string, content: string) => Promise<JournalEntry>;
  /** Loading state */
  isLoading: boolean;
  /** Error message if any */
  error: string | null;
  /** Refresh entries from storage */
  refreshEntries: () => void;
}

/**
 * Hook for managing journal entries
 */
export const useEntries = (): UseEntriesReturn => {
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load entries from Entry Service (already sorted by createdAt descending)
  const loadEntries = useCallback(() => {
    try {
      setIsLoading(true);
      setError(null);
      const loadedEntries = entryService.getAllEntries();
      setEntries(loadedEntries);
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : 'Failed to load entries';
      setError(errorMessage);
      console.error('Error loading entries:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Load entries on mount
  useEffect(() => {
    loadEntries();
  }, [loadEntries]);

  // Create entry
  const createEntry = useCallback(
    async (content: string): Promise<JournalEntry> => {
      setIsLoading(true);
      setError(null);
      try {
        const newEntry = entryService.createEntry(content);
        // Reload entries to get updated list
        loadEntries();
        return newEntry;
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : 'Failed to create entry';
        setError(errorMessage);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [loadEntries]
  );

  // Update entry
  const updateEntry = useCallback(
    async (id: string, content: string): Promise<JournalEntry> => {
      setIsLoading(true);
      setError(null);
      try {
        const updatedEntry = entryService.updateEntry(id, content);
        // Reload entries to get updated list
        loadEntries();
        return updatedEntry;
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : 'Failed to update entry';
        setError(errorMessage);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [loadEntries]
  );

  return {
    entries,
    createEntry,
    updateEntry,
    isLoading,
    error,
    refreshEntries: loadEntries,
  };
};
