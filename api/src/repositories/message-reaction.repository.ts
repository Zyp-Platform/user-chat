/**
 * MessageReaction Repository
 * Adapted for user-chat microservice (cross-database architecture)
 *
 * Type-safe repository for immutable MessageReaction records (Create and Read only)
 * Note: No User model joins - userId fields are String references
 */

import type {
  PrismaClient,
  MessageReaction as PrismaMessageReaction,
  Prisma,
} from '../../prisma/generated/client/index.js';
import { prisma } from '../database/index.js';
import type { CreateMessageReactionInput, MessageReactionListQuery } from '../contracts.js';

export class MessageReactionRepository {
  constructor(private db: PrismaClient = prisma) {}

  async create(input: CreateMessageReactionInput): Promise<PrismaMessageReaction> {
    return await this.db.messageReaction.create({
      data: {
        messageId: input.messageId,
        userId: input.userId,
        userName: input.userName,
        userAvatar: input.userAvatar,
        emoji: input.emoji,
      },
    });
  }

  async findById(id: string): Promise<PrismaMessageReaction | null> {
    return await this.db.messageReaction.findUnique({
      where: { id },
      include: {
        message: true,
      },
    });
  }

  async findByMessageUserEmoji(
    messageId: string,
    userId: string,
    emoji: string
  ): Promise<PrismaMessageReaction | null> {
    return await this.db.messageReaction.findUnique({
      where: {
        messageId_userId_emoji: {
          messageId,
          userId,
          emoji,
        },
      },
    });
  }

  async delete(id: string): Promise<PrismaMessageReaction> {
    return await this.db.messageReaction.delete({
      where: { id },
    });
  }

  async deleteByMessageUserEmoji(
    messageId: string,
    userId: string,
    emoji: string
  ): Promise<PrismaMessageReaction | null> {
    try {
      return await this.db.messageReaction.delete({
        where: {
          messageId_userId_emoji: {
            messageId,
            userId,
            emoji,
          },
        },
      });
    } catch {
      return null;
    }
  }

  async findAll(query: MessageReactionListQuery = {}): Promise<PrismaMessageReaction[]> {
    const where: Prisma.MessageReactionWhereInput = {};

    if (query.messageId) {
      where.messageId = query.messageId;
    }

    if (query.userId) {
      where.userId = query.userId;
    }

    return await this.db.messageReaction.findMany({
      where,
      orderBy: { createdAt: 'asc' },
    });
  }

  async findByMessage(messageId: string): Promise<PrismaMessageReaction[]> {
    return await this.db.messageReaction.findMany({
      where: { messageId },
      orderBy: { createdAt: 'asc' },
    });
  }

  async findByUser(userId: string, limit = 50): Promise<PrismaMessageReaction[]> {
    return await this.db.messageReaction.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: limit,
      include: {
        message: {
          select: {
            id: true,
            conversationId: true,
            content: true,
          },
        },
      },
    });
  }

  async findByMessageAndUser(messageId: string, userId: string): Promise<PrismaMessageReaction[]> {
    return await this.db.messageReaction.findMany({
      where: {
        messageId,
        userId,
      },
    });
  }

  async countByMessage(messageId: string): Promise<number> {
    return await this.db.messageReaction.count({
      where: { messageId },
    });
  }

  async countByEmoji(messageId: string, emoji: string): Promise<number> {
    return await this.db.messageReaction.count({
      where: {
        messageId,
        emoji,
      },
    });
  }

  async getGroupedReactions(messageId: string): Promise<
    Array<{
      emoji: string;
      count: number;
      users: Array<{ id: string; name: string }>;
    }>
  > {
    const reactions = await this.db.messageReaction.findMany({
      where: { messageId },
    });

    const grouped = reactions.reduce(
      (
        acc: Record<
          string,
          { emoji: string; count: number; users: Array<{ id: string; name: string }> }
        >,
        reaction: { emoji: string; userId: string; userName: string | null }
      ) => {
        if (!acc[reaction.emoji]) {
          acc[reaction.emoji] = {
            emoji: reaction.emoji,
            count: 0,
            users: [],
          };
        }

        acc[reaction.emoji].count++;
        acc[reaction.emoji].users.push({
          id: reaction.userId,
          name: reaction.userName || 'Unknown',
        });

        return acc;
      },
      {} as Record<
        string,
        { emoji: string; count: number; users: Array<{ id: string; name: string }> }
      >
    );

    return Object.values(grouped);
  }

  async hasUserReacted(messageId: string, userId: string, emoji: string): Promise<boolean> {
    const count = await this.db.messageReaction.count({
      where: {
        messageId,
        userId,
        emoji,
      },
    });

    return count > 0;
  }

  async toggle(
    messageId: string,
    userId: string,
    emoji: string
  ): Promise<{ action: 'added' | 'removed'; reaction: PrismaMessageReaction | null }> {
    const existing = await this.findByMessageUserEmoji(messageId, userId, emoji);

    if (existing) {
      await this.delete(existing.id);
      return { action: 'removed', reaction: null };
    } else {
      const reaction = await this.create({ messageId, userId, emoji });
      return { action: 'added', reaction };
    }
  }

  async getMostPopular(
    messageId: string,
    limit = 5
  ): Promise<Array<{ emoji: string; count: number }>> {
    const grouped = await this.getGroupedReactions(messageId);

    return grouped
      .sort((a, b) => b.count - a.count)
      .slice(0, limit)
      .map(({ emoji, count }) => ({ emoji, count }));
  }

  async deleteAllForMessage(messageId: string): Promise<number> {
    const result = await this.db.messageReaction.deleteMany({
      where: { messageId },
    });

    return result.count;
  }

  async deleteAllByUserInConversation(userId: string, conversationId: string): Promise<number> {
    const result = await this.db.messageReaction.deleteMany({
      where: {
        userId,
        message: {
          conversationId,
        },
      },
    });

    return result.count;
  }
}

export const messageReactionRepository = new MessageReactionRepository();
