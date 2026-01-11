import {
  getCurrentDate,
  getCurrentTime,
  getCurrentISOString,
  formatDateForDisplay,
  formatTimeForDisplay,
} from '../../src/utils/dateUtils';

describe('dateUtils', () => {
  // Mock Date for consistent tests
  const mockDate = new Date('2025-01-27T10:30:45.123Z');
  const originalDate = global.Date;

  beforeEach(() => {
    global.Date = jest.fn(() => mockDate) as any;
    global.Date.now = jest.fn(() => mockDate.getTime());
    global.Date.parse = originalDate.parse;
    global.Date.UTC = originalDate.UTC;
  });

  afterEach(() => {
    global.Date = originalDate;
  });

  describe('getCurrentDate', () => {
    it('should return date in YYYY-MM-DD format', () => {
      const date = getCurrentDate();
      expect(date).toBe('2025-01-27');
    });

    it('should pad month and day with zeros', () => {
      const januaryDate = new Date('2025-01-05T10:30:45.123Z');
      global.Date = jest.fn(() => januaryDate) as any;
      const date = getCurrentDate();
      expect(date).toBe('2025-01-05');
    });

    it('should handle single digit month and day correctly', () => {
      const singleDigitDate = new Date('2025-01-05T10:30:45.123Z');
      global.Date = jest.fn(() => singleDigitDate) as any;
      const date = getCurrentDate();
      expect(date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    });
  });

  describe('getCurrentTime', () => {
    it('should return time in HH:mm format (24-hour)', () => {
      const time = getCurrentTime();
      expect(time).toBe('10:30');
    });

    it('should pad hours and minutes with zeros', () => {
      const earlyTime = new Date('2025-01-27T05:05:45.123Z');
      global.Date = jest.fn(() => earlyTime) as any;
      const time = getCurrentTime();
      expect(time).toBe('05:05');
    });

    it('should handle 24-hour format correctly', () => {
      const lateTime = new Date('2025-01-27T23:45:45.123Z');
      global.Date = jest.fn(() => lateTime) as any;
      const time = getCurrentTime();
      expect(time).toBe('23:45');
    });

    it('should match HH:mm format pattern', () => {
      const time = getCurrentTime();
      expect(time).toMatch(/^\d{2}:\d{2}$/);
    });
  });

  describe('getCurrentISOString', () => {
    it('should return ISO 8601 datetime string', () => {
      const isoString = getCurrentISOString();
      expect(isoString).toBe('2025-01-27T10:30:45.123Z');
    });

    it('should return valid ISO 8601 format', () => {
      const isoString = getCurrentISOString();
      // ISO 8601 format: YYYY-MM-DDTHH:mm:ss.sssZ
      expect(isoString).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/);
    });

    it('should use current date/time', () => {
      const before = new Date().toISOString();
      const isoString = getCurrentISOString();
      const after = new Date().toISOString();
      // Since we're mocking Date, this will be consistent
      expect(isoString).toBe(mockDate.toISOString());
    });
  });

  describe('formatDateForDisplay', () => {
    // Restore original Date for these tests since formatDateForDisplay creates new Date objects
    const originalDate = global.Date;

    afterEach(() => {
      global.Date = originalDate;
    });

    it('should format YYYY-MM-DD to readable format', () => {
      global.Date = originalDate;
      const formatted = formatDateForDisplay('2025-01-27');
      expect(formatted).toBe('January 27, 2025');
    });

    it('should handle different dates correctly', () => {
      global.Date = originalDate;
      const formatted = formatDateForDisplay('2025-12-25');
      expect(formatted).toBe('December 25, 2025');
    });

    it('should handle single digit month and day', () => {
      global.Date = originalDate;
      const formatted = formatDateForDisplay('2025-01-05');
      expect(formatted).toBe('January 5, 2025');
    });

    it('should return empty string for empty input', () => {
      global.Date = originalDate;
      const formatted = formatDateForDisplay('');
      expect(formatted).toBe('');
    });

    it('should return empty string for whitespace-only input', () => {
      global.Date = originalDate;
      const formatted = formatDateForDisplay('   ');
      expect(formatted).toBe('');
    });

    it('should return original string for invalid date', () => {
      global.Date = originalDate;
      const formatted = formatDateForDisplay('invalid-date');
      expect(formatted).toBe('invalid-date');
    });

    it('should handle edge case dates', () => {
      global.Date = originalDate;
      const formatted = formatDateForDisplay('2025-02-28');
      // February 28, 2025 is valid
      expect(formatted).toContain('2025');
      expect(formatted).toContain('February');
    });
  });

  describe('formatTimeForDisplay', () => {
    // Restore original Date for these tests since formatTimeForDisplay creates new Date objects
    const originalDate = global.Date;

    afterEach(() => {
      global.Date = originalDate;
    });

    it('should format HH:mm to 12-hour format with AM/PM', () => {
      global.Date = originalDate;
      const formatted = formatTimeForDisplay('10:30');
      expect(formatted).toMatch(/10:30\s*(AM|PM)/i);
    });

    it('should convert 24-hour to 12-hour format', () => {
      global.Date = originalDate;
      const morning = formatTimeForDisplay('09:15');
      expect(morning).toMatch(/9:15\s*AM/i);

      const afternoon = formatTimeForDisplay('14:30');
      expect(afternoon).toMatch(/2:30\s*PM/i);

      const evening = formatTimeForDisplay('23:45');
      expect(evening).toMatch(/11:45\s*PM/i);
    });

    it('should handle midnight correctly', () => {
      global.Date = originalDate;
      const formatted = formatTimeForDisplay('00:00');
      expect(formatted).toMatch(/12:00\s*AM/i);
    });

    it('should handle noon correctly', () => {
      global.Date = originalDate;
      const formatted = formatTimeForDisplay('12:00');
      expect(formatted).toMatch(/12:00\s*PM/i);
    });

    it('should return empty string for empty input', () => {
      global.Date = originalDate;
      const formatted = formatTimeForDisplay('');
      expect(formatted).toBe('');
    });

    it('should return empty string for whitespace-only input', () => {
      global.Date = originalDate;
      const formatted = formatTimeForDisplay('   ');
      expect(formatted).toBe('');
    });

    it('should return original string for invalid time format', () => {
      global.Date = originalDate;
      const formatted = formatTimeForDisplay('invalid-time');
      expect(formatted).toBe('invalid-time');
    });

    it('should return original string for invalid hour (>= 24)', () => {
      global.Date = originalDate;
      const formatted = formatTimeForDisplay('25:00');
      expect(formatted).toBe('25:00');
    });

    it('should return original string for invalid minute (>= 60)', () => {
      global.Date = originalDate;
      const formatted = formatTimeForDisplay('10:60');
      expect(formatted).toBe('10:60');
    });

    it('should handle single digit hours correctly', () => {
      global.Date = originalDate;
      const formatted = formatTimeForDisplay('05:30');
      expect(formatted).toMatch(/5:30\s*AM/i);
    });
  });
});

