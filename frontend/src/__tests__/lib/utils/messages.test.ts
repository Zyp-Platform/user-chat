/**
 * Tests for message utility functions
 */

import { describe, it, expect } from 'vitest';
import { truncateMessage, extractMessageText } from '@/lib/utils/messages';

describe('message utilities', () => {
  describe('truncateMessage', () => {
    it('returns empty string for empty input', () => {
      expect(truncateMessage('')).toBe('');
    });

    it('returns full message if shorter than max length', () => {
      const shortMessage = 'Hello, world!';
      expect(truncateMessage(shortMessage)).toBe('Hello, world!');
    });

    it('truncates long messages to default 100 characters', () => {
      const longMessage = 'A'.repeat(200);
      const result = truncateMessage(longMessage);
      expect(result).toHaveLength(103); // 100 + '...'
      expect(result.endsWith('...')).toBe(true);
    });

    it('truncates to custom max length', () => {
      const message = 'Hello, world! This is a longer message.';
      const result = truncateMessage(message, 20);
      expect(result).toHaveLength(23); // 20 + '...'
      expect(result).toBe('Hello, world! This i...');
    });

    it('returns full message if exactly max length', () => {
      const message = 'A'.repeat(100);
      const result = truncateMessage(message);
      expect(result).toBe(message);
      expect(result).not.toContain('...');
    });

    it('handles max length of 0', () => {
      const message = 'Hello';
      const result = truncateMessage(message, 0);
      expect(result).toBe('...');
    });
  });

  describe('extractMessageText', () => {
    it('returns empty string for null/undefined', () => {
      expect(extractMessageText(null)).toBe('');
      expect(extractMessageText(undefined)).toBe('');
    });

    it('returns string as-is', () => {
      const message = 'Hello, world!';
      expect(extractMessageText(message)).toBe('Hello, world!');
    });

    it('extracts text property from object', () => {
      const message = { text: 'Hello from text prop' };
      expect(extractMessageText(message)).toBe('Hello from text prop');
    });

    it('extracts content property from object', () => {
      const message = { content: 'Hello from content prop' };
      expect(extractMessageText(message)).toBe('Hello from content prop');
    });

    it('extracts body property from object', () => {
      const message = { body: 'Hello from body prop' };
      expect(extractMessageText(message)).toBe('Hello from body prop');
    });

    it('prioritizes text over content and body', () => {
      const message = {
        text: 'Text value',
        content: 'Content value',
        body: 'Body value'
      };
      expect(extractMessageText(message)).toBe('Text value');
    });

    it('prioritizes content over body when text is missing', () => {
      const message = {
        content: 'Content value',
        body: 'Body value'
      };
      expect(extractMessageText(message)).toBe('Content value');
    });

    it('converts non-string objects to string', () => {
      const message = { foo: 'bar', baz: 123 };
      expect(extractMessageText(message)).toContain('[object Object]');
    });

    it('handles numeric values', () => {
      expect(extractMessageText(42)).toBe('42');
    });

    it('handles boolean values', () => {
      expect(extractMessageText(true)).toBe('true');
      // False converts to empty string since !false is truthy
      expect(extractMessageText(false)).toBe('');
    });
  });
});
