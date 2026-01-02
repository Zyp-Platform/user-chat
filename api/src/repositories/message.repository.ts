/**
 * Message Repository
 * Adapted for user-chat microservice (cross-database architecture)
 *
 * Type-safe repository for Message entity with CRUD operations
 * Note: No User model joins - userId fields are String references
 */

import type { PrismaClient, Message as PrismaMessage, Prisma } from '../../prisma/generated/client/index.js';
import { prisma } from '../database/index.js';
import type { CreateMessageInput, UpdateMessageInput, MessageListQuery } from '../contracts.js';

export class MessageRepository {
  constructor(private db: PrismaClient = prisma) {}

  async create(input: CreateMessageInput): Promise<PrismaMessage> {
    return await this.db.message.create({
      data: {
        conversationId: input.conversationId,
        senderId: input.senderId,
        senderName: input.senderName,
        senderAvatar: input.senderAvatar,
        type: input.contentType || 'text',
        content: input.content as Prisma.InputJsonValue,
        replyTo: input.replyToId,
        status: 'sent',
        edited: false,
      },
    });
  }

  async findById(id: string): Promise<PrismaMessage | null> {
    return await this.db.message.findUnique({
      where: { id },
      include: {
        conversation: true,
        replyToMessage: true,
        reactions: true,
      },
    });
  }

  async update(id: string, input: UpdateMessageInput): Promise<PrismaMessage> {
    const updateData: Prisma.MessageUpdateInput = { ...input };

    if (input.content) {
      updateData.edited = true;
      updateData.editedAt = new Date();
      updateData.content = input.content as Prisma.InputJsonValue;
    }

    return await this.db.message.update({
      where: { id },
      data: updateData,
    });
  }

  async softDelete(id: string): Promise<PrismaMessage> {
    return await this.db.message.update({
      where: { id },
      data: { deleted: true },
    });
  }

  async delete(id: string): Promise<PrismaMessage> {
    return await this.db.message.delete({
      where: { id },
    });
  }

  async findAll(query: MessageListQuery = {}): Promise<{
    messages: PrismaMessage[];
    total: number;
    page: number;
    pageSize: number;
  }> {
    const page = query.page || 1;
    const pageSize = query.pageSize || 50;
    const skip = (page - 1) * pageSize;

    const where: Prisma.MessageWhereInput = { deleted: false };

    if (query.conversationId) {
      where.conversationId = query.conversationId;
    }

    if (query.senderId) {
      where.senderId = query.senderId;
    }

    if (query.status) {
      where.status = query.status;
    }

    const orderBy: Prisma.MessageOrderByWithRelationInput = {};
    orderBy.sentAt = query.sortOrder || 'desc';

    const [messages, total] = await Promise.all([
      this.db.message.findMany({
        where,
        orderBy,
        skip,
        take: pageSize,
        include: {
          reactions: true,
        },
      }),
      this.db.message.count({ where }),
    ]);

    return {
      messages,
      total,
      page,
      pageSize,
    };
  }

  async findByConversation(
    conversationId: string,
    limit = 50,
    beforeMessageId?: string
  ): Promise<PrismaMessage[]> {
    const where: Prisma.MessageWhereInput = {
      conversationId,
      deleted: false,
    };

    if (beforeMessageId) {
      const beforeMessage = await this.db.message.findUnique({
        where: { id: beforeMessageId },
        select: { sentAt: true },
      });

      if (beforeMessage) {
        where.sentAt = { lt: beforeMessage.sentAt };
      }
    }

    return await this.db.message.findMany({
      where,
      orderBy: { sentAt: 'desc' },
      take: limit,
      include: {
        replyToMessage: true,
        reactions: true,
      },
    });
  }

  async findBySender(senderId: string, limit = 50): Promise<PrismaMessage[]> {
    return await this.db.message.findMany({
      where: {
        senderId,
        deleted: false,
      },
      orderBy: { sentAt: 'desc' },
      take: limit,
    });
  }

  async updateStatus(
    id: string,
    status: 'sent' | 'delivered' | 'read' | 'failed'
  ): Promise<PrismaMessage> {
    const updateData: Prisma.MessageUpdateInput = { status };

    if (status === 'delivered') {
      updateData.deliveredAt = new Date();
    } else if (status === 'read') {
      updateData.readAt = new Date();
      updateData.deliveredAt = updateData.deliveredAt || new Date();
    }

    return await this.db.message.update({
      where: { id },
      data: updateData,
    });
  }

  async markAsDelivered(messageIds: string[]): Promise<number> {
    const result = await this.db.message.updateMany({
      where: {
        id: { in: messageIds },
        status: 'sent',
      },
      data: {
        status: 'delivered',
        deliveredAt: new Date(),
      },
    });

    return result.count;
  }

  async markAsRead(messageIds: string[]): Promise<number> {
    const result = await this.db.message.updateMany({
      where: {
        id: { in: messageIds },
        status: { in: ['sent', 'delivered'] },
      },
      data: {
        status: 'read',
        readAt: new Date(),
      },
    });

    return result.count;
  }

  async markConversationAsRead(conversationId: string, userId: string): Promise<number> {
    const result = await this.db.message.updateMany({
      where: {
        conversationId,
        senderId: { not: userId },
        status: { in: ['sent', 'delivered'] },
      },
      data: {
        status: 'read',
        readAt: new Date(),
      },
    });

    return result.count;
  }

  async countUnread(conversationId: string, userId: string): Promise<number> {
    return await this.db.message.count({
      where: {
        conversationId,
        senderId: { not: userId },
        status: { in: ['sent', 'delivered'] },
        deleted: false,
      },
    });
  }

  async getLastMessage(conversationId: string): Promise<PrismaMessage | null> {
    return await this.db.message.findFirst({
      where: {
        conversationId,
        deleted: false,
      },
      orderBy: { sentAt: 'desc' },
    });
  }

  async searchInConversation(
    conversationId: string,
    searchTerm: string,
    limit = 20
  ): Promise<PrismaMessage[]> {
    return await this.db.message.findMany({
      where: {
        conversationId,
        deleted: false,
        content: {
          path: ['text'],
          string_contains: searchTerm,
        },
      },
      orderBy: { sentAt: 'desc' },
      take: limit,
    });
  }

  async countByConversation(conversationId: string): Promise<number> {
    return await this.db.message.count({
      where: {
        conversationId,
        deleted: false,
      },
    });
  }

  async findByType(
    conversationId: string,
    contentType: string,
    limit = 20
  ): Promise<PrismaMessage[]> {
    return await this.db.message.findMany({
      where: {
        conversationId,
        type: contentType,
        deleted: false,
      },
      orderBy: { sentAt: 'desc' },
      take: limit,
    });
  }

  async findWithReplies(id: string): Promise<PrismaMessage | null> {
    return await this.db.message.findUnique({
      where: { id },
      include: {
        replies: {
          orderBy: { sentAt: 'asc' },
        },
        reactions: true,
      },
    });
  }

  async count(): Promise<number> {
    return await this.db.message.count({
      where: { deleted: false },
    });
  }
}

export const messageRepository = new MessageRepository();
