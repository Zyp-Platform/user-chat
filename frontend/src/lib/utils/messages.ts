/**
 * Message utility functions
 * Provides utilities for handling message content
 */

/**
 * Truncate a message to a specified length
 */
export function truncateMessage(message: string, maxLength: number = 100): string {
  if (!message) return '';
  if (message.length <= maxLength) return message;
  return message.slice(0, maxLength) + '...';
}

/**
 * Extract plain text from a message (handles rich content if needed)
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function extractMessageText(message: any): string {
  if (!message) return '';
  if (typeof message === 'string') return message;

  // Handle different message formats
  if (message.text) return message.text;
  if (message.content) return message.content;
  if (message.body) return message.body;

  return String(message);
}
