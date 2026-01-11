/**
 * Journal entry data structure
 */
export interface JournalEntry {
  /** Unique identifier (UUID v4 format) */
  id: string;
  /** Entry text content (user input, required) */
  content: string;
  /** ISO 8601 datetime when entry was created (e.g., "2025-01-27T10:30:00Z") */
  createdAt: string;
  /** ISO 8601 datetime when entry was last updated (same as createdAt initially) */
  updatedAt: string;
  /** Date in YYYY-MM-DD format (e.g., "2025-01-27") */
  date: string;
  /** Time in HH:mm format, 24-hour (e.g., "10:30", "23:45") */
  time: string;
}

