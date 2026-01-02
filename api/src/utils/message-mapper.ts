/**
 * Message Mapper Utility
 * Maps Prisma Message model to API contract format
 */

import type { Message as PrismaMessage } from '../../prisma/generated/client/index.js';
import type { Message } from '../contracts.js';

/**
 * Map Prisma Message to API Message contract
 * Transforms field names to match API expectations:
 * - type → contentType
 * - replyTo → replyToId
 * - edited → isEdited
 */
export function mapMessageToContract(message: PrismaMessage): Message & { contentType: string; replyToId?: string | null; isEdited: boolean } {
  return {
    ...message,
    contentType: message.type,
    replyToId: message.replyTo,
    isEdited: message.edited,
  };
}

/**
 * Map array of Prisma Messages to API contract
 */
export function mapMessagesToContract(messages: PrismaMessage[]): Array<Message & { contentType: string; replyToId?: string | null; isEdited: boolean }> {
  return messages.map(mapMessageToContract);
}
