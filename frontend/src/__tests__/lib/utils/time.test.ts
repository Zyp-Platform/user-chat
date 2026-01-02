/**
 * Tests for time utility functions
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { formatRelativeTime, formatTimeOnly, formatFullTimestamp } from '@/lib/utils/time';

describe('time utilities', () => {
  describe('formatRelativeTime', () => {
    beforeEach(() => {
      vi.useFakeTimers();
      vi.setSystemTime(new Date('2025-11-10T12:00:00Z'));
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    it('returns "just now" for times less than 60 seconds ago', () => {
      const thirtySecondsAgo = new Date('2025-11-10T11:59:30Z');
      expect(formatRelativeTime(thirtySecondsAgo)).toBe('just now');
    });

    it('returns minutes for times less than 60 minutes ago', () => {
      const fiveMinutesAgo = new Date('2025-11-10T11:55:00Z');
      expect(formatRelativeTime(fiveMinutesAgo)).toBe('5 minutes ago');
    });

    it('returns singular "minute" for 1 minute ago', () => {
      const oneMinuteAgo = new Date('2025-11-10T11:59:00Z');
      expect(formatRelativeTime(oneMinuteAgo)).toBe('1 minute ago');
    });

    it('returns hours for times less than 24 hours ago', () => {
      const threeHoursAgo = new Date('2025-11-10T09:00:00Z');
      expect(formatRelativeTime(threeHoursAgo)).toBe('3 hours ago');
    });

    it('returns singular "hour" for 1 hour ago', () => {
      const oneHourAgo = new Date('2025-11-10T11:00:00Z');
      expect(formatRelativeTime(oneHourAgo)).toBe('1 hour ago');
    });

    it('returns days for times less than 7 days ago', () => {
      const twoDaysAgo = new Date('2025-11-08T12:00:00Z');
      expect(formatRelativeTime(twoDaysAgo)).toBe('2 days ago');
    });

    it('returns singular "day" for 1 day ago', () => {
      const oneDayAgo = new Date('2025-11-09T12:00:00Z');
      expect(formatRelativeTime(oneDayAgo)).toBe('1 day ago');
    });

    it('returns weeks for times between 7 days and 4 weeks ago', () => {
      const tenDaysAgo = new Date('2025-10-31T12:00:00Z');
      const result = formatRelativeTime(tenDaysAgo);
      expect(result).toBe('1 week ago');
    });

    it('returns localized date for times older than 4 weeks', () => {
      const thirtyDaysAgo = new Date('2025-10-11T12:00:00Z');
      const result = formatRelativeTime(thirtyDaysAgo);
      expect(result).toContain('10/11/2025');
    });

    it('handles string dates', () => {
      const fiveMinutesAgo = '2025-11-10T11:55:00Z';
      expect(formatRelativeTime(fiveMinutesAgo)).toBe('5 minutes ago');
    });
  });

  describe('formatTimeOnly', () => {
    it('formats time with AM/PM', () => {
      const morning = new Date('2025-11-10T09:30:00Z');
      const result = formatTimeOnly(morning);
      expect(result).toMatch(/\d{1,2}:\d{2}\s[AP]M/);
    });

    it('formats noon correctly', () => {
      const noon = new Date('2025-11-10T12:00:00Z');
      const result = formatTimeOnly(noon);
      // Time format varies by timezone, just check it's formatted
      expect(result).toMatch(/\d{1,2}:\d{2}\s[AP]M/);
    });

    it('handles string dates', () => {
      const timeString = '2025-11-10T14:45:00Z';
      const result = formatTimeOnly(timeString);
      expect(result).toMatch(/\d{1,2}:\d{2}\s[AP]M/);
    });

    it('includes minutes with leading zero', () => {
      const time = new Date('2025-11-10T09:05:00Z');
      const result = formatTimeOnly(time);
      expect(result).toMatch(/05/);
    });
  });

  describe('formatFullTimestamp', () => {
    it('formats complete timestamp with date and time', () => {
      const date = new Date('2025-11-10T14:30:00Z');
      const result = formatFullTimestamp(date);
      expect(result).toContain('Nov');
      expect(result).toContain('10');
      expect(result).toContain('2025');
      expect(result).toMatch(/\d{1,2}:\d{2}\s[AP]M/);
    });

    it('handles string dates', () => {
      const dateString = '2025-01-15T09:30:00Z';
      const result = formatFullTimestamp(dateString);
      expect(result).toContain('Jan');
      expect(result).toContain('15');
      expect(result).toContain('2025');
    });

    it('formats midnight correctly', () => {
      const midnight = new Date('2025-11-10T00:00:00Z');
      const result = formatFullTimestamp(midnight);
      // Time format varies by timezone, just check it's formatted properly
      expect(result).toMatch(/\d{1,2}:\d{2}\s[AP]M/);
    });
  });
});
