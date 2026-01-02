/**
 * Type Mappers
 * Converts Prisma types to contract types by removing relation fields
 */

import type { ConversationParticipant as PrismaConversationParticipant } from '../../prisma/generated/client/index.js';
import type { ConversationParticipant } from '../contracts.js';

/**
 * Maps PrismaConversationParticipant to ConversationParticipant contract type
 * Removes any included relations (like conversation)
 */
export function toConversationParticipant(
  prismaParticipant:
    | PrismaConversationParticipant
    | (PrismaConversationParticipant & { conversation?: unknown })
): ConversationParticipant {
  return {
    id: prismaParticipant.id,
    conversationId: prismaParticipant.conversationId,
    userId: prismaParticipant.userId,
    userName: prismaParticipant.userName,
    userAvatar: prismaParticipant.userAvatar,
    role: prismaParticipant.role,
    joinedAt: prismaParticipant.joinedAt,
    leftAt: prismaParticipant.leftAt,
    lastReadAt: prismaParticipant.lastReadAt,
    muted: prismaParticipant.muted,
    mutedUntil: prismaParticipant.mutedUntil,
    pinned: prismaParticipant.pinned,
    archived: prismaParticipant.archived,
    status: prismaParticipant.status,
  };
}

/**
 * Maps an array of PrismaConversationParticipants to ConversationParticipant contract types
 */
export function toConversationParticipants(
  prismaParticipants: (
    | PrismaConversationParticipant
    | (PrismaConversationParticipant & { conversation?: unknown })
  )[]
): ConversationParticipant[] {
  return prismaParticipants.map(toConversationParticipant);
}
