/**
 * Admin Controller
 * Handles admin-specific operations and analytics
 */

import type { FastifyRequest, FastifyReply } from 'fastify';
import { conversationRepository } from '../repositories/conversation.repository.js';
import { messageRepository } from '../repositories/message.repository.js';
import { prisma } from '../database/index.js';

interface RecentConversation {
  id: string;
  type: string;
  name?: string | null;
  updatedAt: Date;
  participantCount: number;
  lastMessage?: {
    id: string;
    content: unknown;
    sentAt: Date;
  } | null;
}

interface DashboardStats {
  totalConversations: number;
  totalMessages: number;
  totalUsers: number;
  directConversations: number;
  groupConversations: number;
  recentConversations: RecentConversation[];
  activeUsers: number;
}

interface UserActivity {
  userId: string;
  userName: string | null;
  conversationCount: number;
  messageCount: number;
  lastActive: Date | null;
}

interface Announcement {
  id: string;
  title: string;
  message: string;
  createdBy: string;
  createdAt: Date;
}

// In-memory storage for announcements (replace with DB table in production)
const announcements: Announcement[] = [];

export class AdminController {
  /**
   * Get admin dashboard statistics
   */
  async getDashboard(request: FastifyRequest, reply: FastifyReply) {
    try {
      const [
        totalConversations,
        totalMessages,
        directCount,
        groupCount,
        recentConversations,
        uniqueUserIds,
      ] = await Promise.all([
        conversationRepository.count(),
        messageRepository.count(),
        conversationRepository.countByType('direct'),
        conversationRepository.countByType('group'),
        conversationRepository.findRecentlyUpdated(10),
        prisma.conversationParticipant.findMany({
          select: { userId: true },
          distinct: ['userId'],
        }),
      ]);

      // Count active users (users who participated in last 30 days)
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

      const activeParticipants = await prisma.conversationParticipant.findMany({
        where: {
          OR: [{ joinedAt: { gte: thirtyDaysAgo } }, { lastReadAt: { gte: thirtyDaysAgo } }],
        },
        select: { userId: true },
        distinct: ['userId'],
      });

      const stats: DashboardStats = {
        totalConversations,
        totalMessages,
        totalUsers: uniqueUserIds.length,
        directConversations: directCount,
        groupConversations: groupCount,
        recentConversations: recentConversations.slice(0, 10),
        activeUsers: activeParticipants.length,
      };

      return reply.success(stats);
    } catch (error) {
      request.log.error(error);
      return reply.internalError('Failed to fetch dashboard stats');
    }
  }

  /**
   * List all unique users from conversations
   */
  async listUsers(request: FastifyRequest, reply: FastifyReply) {
    try {
      const participants = await prisma.conversationParticipant.findMany({
        select: {
          userId: true,
          userName: true,
          userAvatar: true,
          joinedAt: true,
          lastReadAt: true,
        },
        distinct: ['userId'],
        orderBy: { joinedAt: 'desc' },
      });

      // Get conversation and message counts for each user
      const usersWithStats = await Promise.all(
        participants.map(
          async (p: {
            userId: string;
            userName: string | null;
            userAvatar: string | null;
            joinedAt: Date;
            lastReadAt: Date | null;
          }) => {
            const [conversationCount, messageCount] = await Promise.all([
              prisma.conversationParticipant.count({
                where: { userId: p.userId },
              }),
              prisma.message.count({
                where: { senderId: p.userId },
              }),
            ]);

            return {
              userId: p.userId,
              userName: p.userName,
              userAvatar: p.userAvatar,
              conversationCount,
              messageCount,
              lastActive: p.lastReadAt || p.joinedAt,
            };
          }
        )
      );

      return reply.success(usersWithStats);
    } catch (error) {
      request.log.error(error);
      return reply.internalError('Failed to fetch users');
    }
  }

  /**
   * Get specific user's conversation activity
   */
  async getUserActivity(request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) {
    try {
      const { id: userId } = request.params;

      const [conversations, messages, participants] = await Promise.all([
        prisma.conversation.findMany({
          where: {
            participants: {
              some: { userId },
            },
          },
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
          orderBy: { updatedAt: 'desc' },
        }),
        prisma.message.findMany({
          where: { senderId: userId },
          orderBy: { sentAt: 'desc' },
          take: 50,
        }),
        prisma.conversationParticipant.findFirst({
          where: { userId },
          orderBy: { lastReadAt: 'desc' },
        }),
      ]);

      const activity: UserActivity = {
        userId,
        userName: participants?.userName || null,
        conversationCount: conversations.length,
        messageCount: messages.length,
        lastActive: participants?.lastReadAt || participants?.joinedAt || null,
      };

      return reply.success({
        activity,
        conversations: conversations.slice(0, 10),
        recentMessages: messages.slice(0, 20),
      });
    } catch (error) {
      request.log.error(error);
      return reply.internalError('Failed to fetch user activity');
    }
  }

  /**
   * List flagged/reported content (stub for future implementation)
   */
  async listReports(request: FastifyRequest, reply: FastifyReply) {
    try {
      // Stub: In production, this would query a Reports table
      // For now, return empty array with structure
      interface ReportStub {
        id: string;
        contentType: 'message' | 'conversation' | 'user';
        contentId: string;
        reportedBy: string;
        reason: string;
        status: 'pending' | 'resolved' | 'dismissed';
        createdAt: Date;
        resolvedAt?: Date | null;
      }
      const reports: ReportStub[] = [];

      return reply.success({
        reports,
        total: 0,
        message: 'Report system not yet implemented',
      });
    } catch (error) {
      request.log.error(error);
      return reply.internalError('Failed to fetch reports');
    }
  }

  /**
   * Resolve a report (stub for future implementation)
   */
  async resolveReport(request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) {
    try {
      const { id } = request.params;

      // Stub: In production, this would update a Reports table
      return reply.success({
        message: 'Report system not yet implemented',
        reportId: id,
      });
    } catch (error) {
      request.log.error(error);
      return reply.internalError('Failed to resolve report');
    }
  }

  /**
   * Create system-wide announcement
   */
  async createAnnouncement(
    request: FastifyRequest<{
      Body: { title: string; message: string };
    }>,
    reply: FastifyReply
  ) {
    try {
      const userId = request.userId!; // Safe - checked by preHandler

      const { title, message } = request.body;

      if (!title || !message) {
        return reply.badRequest('Title and message are required');
      }

      const announcement: Announcement = {
        id: crypto.randomUUID(),
        title,
        message,
        createdBy: userId,
        createdAt: new Date(),
      };

      announcements.unshift(announcement);

      // Keep only last 100 announcements in memory
      if (announcements.length > 100) {
        announcements.length = 100;
      }

      return reply.created(announcement);
    } catch (error) {
      request.log.error(error);
      return reply.internalError('Failed to create announcement');
    }
  }

  /**
   * List system announcements
   */
  async listAnnouncements(request: FastifyRequest, reply: FastifyReply) {
    try {
      // Return most recent 50 announcements
      return reply.success({
        announcements: announcements.slice(0, 50),
        total: announcements.length,
      });
    } catch (error) {
      request.log.error(error);
      return reply.internalError('Failed to fetch announcements');
    }
  }
}

export const adminController = new AdminController();
