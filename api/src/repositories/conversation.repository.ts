/**
 * Conversation Repository
 * Adapted for user-chat microservice (cross-database architecture)
 *
 * Type-safe repository for Conversation entity with CRUD operations
 * Note: No User model joins - userId fields are String references
 */

import type {
  PrismaClient,
  Conversation as PrismaConversation,
  Prisma,
} from '../../prisma/generated/client/index.js';
import { prisma } from '../database/index.js';
import type {
  CreateConversationInput,
  UpdateConversationInput,
  ConversationListQuery,
} from '../contracts.js';

export class ConversationRepository {
  constructor(private db: PrismaClient = prisma) {}

  async create(input: CreateConversationInput): Promise<PrismaConversation> {
    return await this.db.conversation.create({
      data: {
        type: input.type,
        createdBy: input.createdBy,
        createdByName: input.createdByName,
        title: input.title,
        name: input.name,
        avatarUrl: input.avatarUrl,
      },
    });
  }

  async findById(id: string): Promise<PrismaConversation | null> {
    return await this.db.conversation.findUnique({
      where: { id },
      include: {
        participants: {
          where: { leftAt: null },
        },
      },
    });
  }

  async update(id: string, input: UpdateConversationInput): Promise<PrismaConversation> {
    return await this.db.conversation.update({
      where: { id },
      data: input,
    });
  }

  async delete(id: string): Promise<PrismaConversation> {
    return await this.db.conversation.delete({
      where: { id },
    });
  }

  async findAll(query: ConversationListQuery = {}): Promise<{
    conversations: PrismaConversation[];
    total: number;
    page: number;
    pageSize: number;
  }> {
    const page = query.page || 1;
    const pageSize = query.pageSize || 20;
    const skip = (page - 1) * pageSize;

    const orderBy: Prisma.ConversationOrderByWithRelationInput = {};
    orderBy.updatedAt = query.sortOrder || 'desc';

    const [conversations, total] = await Promise.all([
      this.db.conversation.findMany({
        orderBy,
        skip,
        take: pageSize,
        include: {
          participants: {
            where: { leftAt: null },
          },
        },
      }),
      this.db.conversation.count(),
    ]);

    return {
      conversations,
      total,
      page,
      pageSize,
    };
  }

  async findByUserId(userId: string): Promise<PrismaConversation[]> {
    return await this.db.conversation.findMany({
      where: {
        participants: {
          some: {
            userId,
            leftAt: null,
          },
        },
      },
      orderBy: { updatedAt: 'desc' },
      include: {
        participants: {
          where: { leftAt: null },
        },
        messages: {
          where: { deleted: false },
          orderBy: { sentAt: 'desc' },
          take: 1,
        },
      },
    });
  }

  async findDirectConversation(
    userId1: string,
    userId2: string
  ): Promise<PrismaConversation | null> {
    const conversations = await this.db.conversation.findMany({
      where: {
        type: 'direct',
        participants: {
          every: {
            userId: {
              in: [userId1, userId2],
            },
            leftAt: null,
          },
        },
      },
      include: {
        participants: true,
      },
    });

    const directConv = conversations.find((conv: { participants: Array<{ userId: string }> }) => {
      const participantIds = conv.participants.map((p: { userId: string }) => p.userId);
      return (
        participantIds.length === 2 &&
        participantIds.includes(userId1) &&
        participantIds.includes(userId2)
      );
    });

    return directConv || null;
  }

  async findGroupConversations(userId: string): Promise<PrismaConversation[]> {
    return await this.db.conversation.findMany({
      where: {
        type: 'group',
        participants: {
          some: {
            userId,
            leftAt: null,
          },
        },
      },
      orderBy: { updatedAt: 'desc' },
      include: {
        participants: {
          where: { leftAt: null },
        },
      },
    });
  }

  async findByCreator(createdBy: string): Promise<PrismaConversation[]> {
    return await this.db.conversation.findMany({
      where: { createdBy },
      orderBy: { createdAt: 'desc' },
    });
  }

  async countByType(type: 'direct' | 'group'): Promise<number> {
    return await this.db.conversation.count({
      where: { type },
    });
  }

  async count(): Promise<number> {
    return await this.db.conversation.count();
  }

  async findRecentlyUpdated(limit = 20): Promise<PrismaConversation[]> {
    return await this.db.conversation.findMany({
      orderBy: { updatedAt: 'desc' },
      take: limit,
      include: {
        participants: {
          where: { leftAt: null },
        },
      },
    });
  }

  async isUserParticipant(conversationId: string, userId: string): Promise<boolean> {
    const count = await this.db.conversationParticipant.count({
      where: {
        conversationId,
        userId,
        leftAt: null,
      },
    });

    return count > 0;
  }

  async findWithMessages(id: string, messageLimit = 50): Promise<PrismaConversation | null> {
    return await this.db.conversation.findUnique({
      where: { id },
      include: {
        participants: {
          where: { leftAt: null },
        },
        messages: {
          where: { deleted: false },
          orderBy: { sentAt: 'desc' },
          take: messageLimit,
          include: {
            reactions: true,
          },
        },
      },
    });
  }

  async updateLastMessageAt(id: string, timestamp: Date): Promise<PrismaConversation> {
    return await this.db.conversation.update({
      where: { id },
      data: { lastMessageAt: timestamp },
    });
  }
}

export const conversationRepository = new ConversationRepository();
