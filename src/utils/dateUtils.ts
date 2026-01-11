/**
 * Date and time utility functions for journal entries
 */

/**
 * Get current date in YYYY-MM-DD format
 * @returns Date string in YYYY-MM-DD format (e.g., "2025-01-27")
 */
export function getCurrentDate(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Get current time in HH:mm format (24-hour)
 * @returns Time string in HH:mm format (e.g., "10:30", "23:45")
 */
export function getCurrentTime(): string {
  const now = new Date();
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  return `${hours}:${minutes}`;
}

/**
 * Get current datetime in ISO 8601 format
 * @returns ISO 8601 datetime string (e.g., "2025-01-27T10:30:00Z")
 */
export function getCurrentISOString(): string {
  return new Date().toISOString();
}

/**
 * Format date string (YYYY-MM-DD) to readable format
 * @param date - Date string in YYYY-MM-DD format (e.g., "2025-01-27")
 * @returns Formatted date string (e.g., "January 27, 2025")
 */
export function formatDateForDisplay(date: string): string {
  if (!date || date.trim() === '') {
    return '';
  }

  try {
    const dateObj = new Date(date + 'T00:00:00');
    if (isNaN(dateObj.getTime())) {
      return date; // Return original if invalid
    }

    return dateObj.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  } catch (error) {
    console.error('Error formatting date:', error);
    return date; // Return original on error
  }
}

/**
 * Format time string (HH:mm) to readable format
 * @param time - Time string in HH:mm format, 24-hour (e.g., "10:30", "23:45")
 * @returns Formatted time string (e.g., "10:30 AM" or "11:45 PM")
 */
export function formatTimeForDisplay(time: string): string {
  if (!time || time.trim() === '') {
    return '';
  }

  try {
    const [hours, minutes] = time.split(':').map(Number);
    if (isNaN(hours) || isNaN(minutes) || hours < 0 || hours > 23 || minutes < 0 || minutes > 59) {
      return time; // Return original if invalid
    }

    const dateObj = new Date();
    dateObj.setHours(hours, minutes, 0, 0);

    return dateObj.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  } catch (error) {
    console.error('Error formatting time:', error);
    return time; // Return original on error
  }
}

