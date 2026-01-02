/**
 * Tests for general utility functions
 */

import { describe, it, expect } from 'vitest';
import { cn, formatPhoneNumber, formatDateTime, getInitials } from '@/lib/utils';

describe('utils', () => {
  describe('cn (classname merger)', () => {
    it('merges class names', () => {
      expect(cn('class1', 'class2')).toBe('class1 class2');
    });

    it('handles conditional classes', () => {
      const condition1 = false;
      const condition2 = true;
      expect(cn('base', condition1 && 'conditional', condition2 && 'active')).toBe('base active');
    });

    it('deduplicates tailwind classes', () => {
      const result = cn('px-4 py-2', 'px-6');
      expect(result).toBe('py-2 px-6');
    });

    it('handles arrays', () => {
      expect(cn(['class1', 'class2'])).toBe('class1 class2');
    });

    it('handles objects', () => {
      expect(cn({ active: true, disabled: false })).toBe('active');
    });
  });

  describe('formatPhoneNumber', () => {
    it('returns empty string for empty input', () => {
      expect(formatPhoneNumber('')).toBe('');
    });

    it('formats 10-digit US numbers', () => {
      expect(formatPhoneNumber('5551234567')).toBe('(555) 123-4567');
    });

    it('removes non-numeric characters before formatting', () => {
      expect(formatPhoneNumber('(555) 123-4567')).toBe('(555) 123-4567');
      expect(formatPhoneNumber('555.123.4567')).toBe('(555) 123-4567');
      expect(formatPhoneNumber('555 123 4567')).toBe('(555) 123-4567');
    });

    it('formats 11-digit international numbers', () => {
      expect(formatPhoneNumber('15551234567')).toBe('+1 (555) 123-4567');
    });

    it('returns as-is for non-standard formats', () => {
      expect(formatPhoneNumber('123')).toBe('123');
      expect(formatPhoneNumber('12345678901234')).toBe('12345678901234');
    });
  });

  describe('formatDateTime', () => {
    it('returns empty string for empty input', () => {
      expect(formatDateTime('')).toBe('');
    });

    it('formats Date objects', () => {
      const date = new Date('2025-11-10T14:30:00Z');
      const result = formatDateTime(date);
      expect(result).toContain('Nov');
      expect(result).toContain('10');
      expect(result).toContain('2025');
      expect(result).toMatch(/\d{1,2}:\d{2}\s[AP]M/);
    });

    it('formats date strings', () => {
      const dateString = '2025-01-15T09:30:00Z';
      const result = formatDateTime(dateString);
      expect(result).toContain('Jan');
      expect(result).toContain('15');
      expect(result).toContain('2025');
    });

    it('includes time with AM/PM', () => {
      const date = new Date('2025-11-10T15:45:00Z');
      const result = formatDateTime(date);
      expect(result).toMatch(/\d{1,2}:\d{2}\s[AP]M/);
    });
  });

  describe('getInitials', () => {
    it('returns "?" for no names', () => {
      expect(getInitials()).toBe('?');
      expect(getInitials('', '')).toBe('?');
    });

    it('returns first initial only when last name missing', () => {
      expect(getInitials('John')).toBe('J');
    });

    it('returns last initial only when first name missing', () => {
      expect(getInitials('', 'Doe')).toBe('D');
    });

    it('returns both initials in uppercase', () => {
      expect(getInitials('John', 'Doe')).toBe('JD');
    });

    it('converts to uppercase', () => {
      expect(getInitials('john', 'doe')).toBe('JD');
    });

    it('handles single character names', () => {
      expect(getInitials('J', 'D')).toBe('JD');
    });

    it('handles names with spaces', () => {
      expect(getInitials('Mary Jane', 'Watson')).toBe('MW');
    });
  });
});
