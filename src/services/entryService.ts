import type { JournalEntry } from '../types/JournalEntry';
import { storageService } from './storageService';
import { getCurrentDate, getCurrentTime, getCurrentISOString } from '../utils/dateUtils';

/**
 * Entry service for managing journal entries
 */
export const entryService = {
  /**
   * Create a new journal entry
   * @param content - Entry text content (required, cannot be empty)
   * @returns Created JournalEntry object
   * @throws Error if content is empty
   */
  createEntry(content: string): JournalEntry {
    // Validate content is not empty
    const trimmedContent = content.trim();
    if (!trimmedContent) {
      throw new Error('Entry content cannot be empty');
    }

    // Generate unique ID using crypto.randomUUID()
    const id = crypto.randomUUID();

    // Get current date/time
    const date = getCurrentDate();
    const time = getCurrentTime();
    const isoDateTime = getCurrentISOString();

    // Create JournalEntry object
    const entry: JournalEntry = {
      id,
      content: trimmedContent,
      createdAt: isoDateTime,
      updatedAt: isoDateTime,
      date,
      time,
    };

    // Retrieve existing entries
    const entries = storageService.getEntries();

    // Add new entry to beginning of array (newest first)
    const updatedEntries = [entry, ...entries];

    // Save updated entries array
    storageService.saveEntries(updatedEntries);

    // Return created entry
    return entry;
  },

  /**
   * Get all journal entries sorted by createdAt descending (newest first)
   * @returns Sorted array of JournalEntry objects, empty array if none exist
   */
  getAllEntries(): JournalEntry[] {
    // Retrieve entries from storage
    const entries = storageService.getEntries();

    // Return empty array if no entries
    if (!entries || entries.length === 0) {
      return [];
    }

    // Sort entries by createdAt timestamp descending (newest first)
    // Create a copy to avoid mutating the original array
    return [...entries].sort((a, b) => {
      const dateA = new Date(a.createdAt).getTime();
      const dateB = new Date(b.createdAt).getTime();
      return dateB - dateA; // Descending order (newest first)
    });
  },

  /**
   * Get a journal entry by ID
   * @param id - Entry ID to find
   * @returns JournalEntry object if found, null if not found
   */
  getEntryById(id: string): JournalEntry | null {
    // Retrieve entries from storage
    const entries = storageService.getEntries();

    // Find entry with matching id
    const entry = entries.find((e) => e.id === id);

    // Return entry or null if not found
    return entry || null;
  },

  /**
   * Update an existing journal entry
   * @param id - Entry ID to update
   * @param content - New entry text content (required, cannot be empty)
   * @returns Updated JournalEntry object
   * @throws Error if content is empty or entry not found
   */
  updateEntry(id: string, content: string): JournalEntry {
    // Validate content is not empty
    const trimmedContent = content.trim();
    if (!trimmedContent) {
      throw new Error('Entry content cannot be empty');
    }

    // Retrieve entries from storage
    const entries = storageService.getEntries();

    // Find entry index by id
    const entryIndex = entries.findIndex((e) => e.id === id);

    // Throw error if entry not found
    if (entryIndex === -1) {
      throw new Error(`Entry with id ${id} not found`);
    }

    // Get current entry
    const entry = entries[entryIndex];

    // Update entry:
    // - Set content to new content
    // - Set updatedAt to current ISO 8601 datetime
    // - Preserve id, createdAt, date, time (do not change)
    const updatedEntry: JournalEntry = {
      ...entry,
      content: trimmedContent,
      updatedAt: getCurrentISOString(),
    };

    // Update entry in array
    entries[entryIndex] = updatedEntry;

    // Save updated entries array to storage
    storageService.saveEntries(entries);

    // Return updated entry
    return updatedEntry;
  },
};

