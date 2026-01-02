/**
 * ConversationParticipant Repository
 * Adapted for user-chat microservice (cross-database architecture)
 *
 * Type-safe repository for ConversationParticipant entity with CRUD operations
 * Note: No User model joins - userId fields are String references
 */

import type { PrismaClient, Prisma } from '../../prisma/generated/client/index.js';
import { prisma } from '../database/index.js';
import type {
  ConversationParticipant,
  CreateConversationParticipantInput,
  UpdateConversationParticipantInput,
  ConversationParticipantListQuery,
} from '../contracts.js';
import { toConversationParticipant, toConversationParticipants } from '../utils/mappers.js';

export class ConversationParticipantRepository {
  constructor(private db: PrismaClient = prisma) {}

  async create(input: CreateConversationParticipantInput): Promise<ConversationParticipant> {
    const result = await this.db.conversationParticipant.create({
      data: {
        conversationId: input.conversationId,
        userId: input.userId,
        userName: input.userName,
        userAvatar: input.userAvatar,
        role: input.role || 'member',
        muted: input.muted || false,
        mutedUntil: input.mutedUntil,
        pinned: input.pinned || false,
        archived: input.archived || false,
        status: input.status || 'accepted',
      },
    });
    return toConversationParticipant(result);
  }

  async findById(id: string): Promise<ConversationParticipant | null> {
    const result = await this.db.conversationParticipant.findUnique({
      where: { id },
      include: {
        conversation: true,
      },
    });
    return result ? toConversationParticipant(result) : null;
  }

  async findByConversationAndUser(
    conversationId: string,
    userId: string
  ): Promise<ConversationParticipant | null> {
    const result = await this.db.conversationParticipant.findUnique({
      where: {
        conversationId_userId: {
          conversationId,
          userId,
        },
      },
    });
    return result ? toConversationParticipant(result) : null;
  }

  async update(
    id: string,
    input: UpdateConversationParticipantInput
  ): Promise<ConversationParticipant> {
    const result = await this.db.conversationParticipant.update({
      where: { id },
      data: input,
    });
    return toConversationParticipant(result);
  }

  async markAsLeft(id: string): Promise<ConversationParticipant> {
    const result = await this.db.conversationParticipant.update({
      where: { id },
      data: { leftAt: new Date() },
    });
    return toConversationParticipant(result);
  }

  async delete(id: string): Promise<ConversationParticipant> {
    const result = await this.db.conversationParticipant.delete({
      where: { id },
    });
    return toConversationParticipant(result);
  }

  async findAll(query: ConversationParticipantListQuery = {}): Promise<ConversationParticipant[]> {
    const where: Prisma.ConversationParticipantWhereInput = {};

    if (query.conversationId) {
      where.conversationId = query.conversationId;
    }

    if (query.userId) {
      where.userId = query.userId;
    }

    if (query.role) {
      where.role = query.role;
    }

    if (query.status) {
      where.status = query.status;
    }

    const results = await this.db.conversationParticipant.findMany({
      where,
      include: {
        conversation: true,
      },
    });
    return toConversationParticipants(results);
  }

  async findActiveByConversation(conversationId: string): Promise<ConversationParticipant[]> {
    const results = await this.db.conversationParticipant.findMany({
      where: {
        conversationId,
        leftAt: null,
      },
    });
    return toConversationParticipants(results);
  }

  async findAllByConversation(conversationId: string): Promise<ConversationParticipant[]> {
    const results = await this.db.conversationParticipant.findMany({
      where: { conversationId },
      orderBy: { joinedAt: 'asc' },
    });
    return toConversationParticipants(results);
  }

  async findByUser(userId: string, activeOnly = true): Promise<ConversationParticipant[]> {
    const where: Prisma.ConversationParticipantWhereInput = { userId };

    if (activeOnly) {
      where.leftAt = null;
    }

    const results = await this.db.conversationParticipant.findMany({
      where,
      include: {
        conversation: {
          include: {
            participants: {
              where: { leftAt: null },
            },
          },
        },
      },
      orderBy: { conversation: { updatedAt: 'desc' } },
    });
    return toConversationParticipants(results);
  }

  async findAdminsByConversation(conversationId: string): Promise<ConversationParticipant[]> {
    const results = await this.db.conversationParticipant.findMany({
      where: {
        conversationId,
        role: 'admin',
        leftAt: null,
      },
    });
    return toConversationParticipants(results);
  }

  async updateRole(id: string, role: 'admin' | 'member'): Promise<ConversationParticipant> {
    const result = await this.db.conversationParticipant.update({
      where: { id },
      data: { role },
    });
    return toConversationParticipant(result);
  }

  async mute(id: string, mutedUntil?: Date): Promise<ConversationParticipant> {
    const result = await this.db.conversationParticipant.update({
      where: { id },
      data: {
        muted: true,
        mutedUntil,
      },
    });
    return toConversationParticipant(result);
  }

  async unmute(id: string): Promise<ConversationParticipant> {
    const result = await this.db.conversationParticipant.update({
      where: { id },
      data: {
        muted: false,
        mutedUntil: null,
      },
    });
    return toConversationParticipant(result);
  }

  async pin(id: string): Promise<ConversationParticipant> {
    const result = await this.db.conversationParticipant.update({
      where: { id },
      data: { pinned: true },
    });
    return toConversationParticipant(result);
  }

  async unpin(id: string): Promise<ConversationParticipant> {
    const result = await this.db.conversationParticipant.update({
      where: { id },
      data: { pinned: false },
    });
    return toConversationParticipant(result);
  }

  async archive(id: string): Promise<ConversationParticipant> {
    const result = await this.db.conversationParticipant.update({
      where: { id },
      data: { archived: true },
    });
    return toConversationParticipant(result);
  }

  async unarchive(id: string): Promise<ConversationParticipant> {
    const result = await this.db.conversationParticipant.update({
      where: { id },
      data: { archived: false },
    });
    return toConversationParticipant(result);
  }

  async updateStatus(id: string, status: string): Promise<ConversationParticipant> {
    const result = await this.db.conversationParticipant.update({
      where: { id },
      data: { status },
    });
    return toConversationParticipant(result);
  }

  async isParticipant(conversationId: string, userId: string): Promise<boolean> {
    const count = await this.db.conversationParticipant.count({
      where: {
        conversationId,
        userId,
        leftAt: null,
      },
    });

    return count > 0;
  }

  async isAdmin(conversationId: string, userId: string): Promise<boolean> {
    const count = await this.db.conversationParticipant.count({
      where: {
        conversationId,
        userId,
        role: 'admin',
        leftAt: null,
      },
    });

    return count > 0;
  }

  async countActiveParticipants(conversationId: string): Promise<number> {
    return await this.db.conversationParticipant.count({
      where: {
        conversationId,
        leftAt: null,
      },
    });
  }

  async addMultiple(
    conversationId: string,
    userIds: string[],
    role: 'admin' | 'member' = 'member'
  ): Promise<ConversationParticipant[]> {
    const data = userIds.map((userId) => ({
      conversationId,
      userId,
      role,
      muted: false,
      pinned: false,
      archived: false,
      status: 'accepted',
    }));

    await this.db.conversationParticipant.createMany({
      data,
      skipDuplicates: true,
    });

    const results = await this.db.conversationParticipant.findMany({
      where: {
        conversationId,
        userId: { in: userIds },
      },
    });
    return toConversationParticipants(results);
  }

  async findPendingRequests(userId: string): Promise<ConversationParticipant[]> {
    const results = await this.db.conversationParticipant.findMany({
      where: {
        userId,
        status: 'pending',
        leftAt: null,
      },
      include: {
        conversation: true,
      },
    });
    return toConversationParticipants(results);
  }

  async findPinnedConversations(userId: string): Promise<ConversationParticipant[]> {
    const results = await this.db.conversationParticipant.findMany({
      where: {
        userId,
        pinned: true,
        leftAt: null,
      },
      include: {
        conversation: true,
      },
      orderBy: { conversation: { lastMessageAt: 'desc' } },
    });
    return toConversationParticipants(results);
  }

  async findArchivedConversations(userId: string): Promise<ConversationParticipant[]> {
    const results = await this.db.conversationParticipant.findMany({
      where: {
        userId,
        archived: true,
        leftAt: null,
      },
      include: {
        conversation: true,
      },
      orderBy: { conversation: { lastMessageAt: 'desc' } },
    });
    return toConversationParticipants(results);
  }
}

export const conversationParticipantRepository = new ConversationParticipantRepository();
