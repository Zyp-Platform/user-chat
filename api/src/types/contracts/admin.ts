/**
 * Admin Contract
 * Types for admin operations and analytics
 */

import { z } from 'zod';

// ============================================================================
// TypeScript Interfaces
// ============================================================================

/**
 * Recent conversation summary
 */
export interface RecentConversation {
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

/**
 * Dashboard statistics
 */
export interface DashboardStats {
  totalConversations: number;
  totalMessages: number;
  totalUsers: number;
  directConversations: number;
  groupConversations: number;
  recentConversations: RecentConversation[];
  activeUsers: number;
}

/**
 * User activity details
 */
export interface UserActivity {
  userId: string;
  userName: string | null;
  conversationCount: number;
  messageCount: number;
  lastActive: Date | null;
}

/**
 * User with statistics
 */
export interface UserWithStats {
  userId: string;
  userName: string | null;
  userAvatar: string | null;
  conversationCount: number;
  messageCount: number;
  lastActive: Date | null;
}

/**
 * System announcement
 */
export interface Announcement {
  id: string;
  title: string;
  message: string;
  createdBy: string;
  createdAt: Date;
}

/**
 * Create announcement input
 */
export interface CreateAnnouncementInput {
  title: string;
  message: string;
}

/**
 * Report (stub for future implementation)
 */
export interface Report {
  id: string;
  contentType: 'message' | 'conversation' | 'user';
  contentId: string;
  reportedBy: string;
  reason: string;
  status: 'pending' | 'resolved' | 'dismissed';
  createdAt: Date;
  resolvedAt?: Date | null;
}

// ============================================================================
// Zod Validation Schemas
// ============================================================================

export const recentConversationSchema = z.object({
  id: z.string().uuid(),
  type: z.string(),
  name: z.string().nullable().optional(),
  updatedAt: z.date(),
  participantCount: z.number().int().nonnegative(),
  lastMessage: z
    .object({
      id: z.string().uuid(),
      content: z.unknown(),
      sentAt: z.date(),
    })
    .nullable()
    .optional(),
});

export const dashboardStatsSchema = z.object({
  totalConversations: z.number().int().nonnegative(),
  totalMessages: z.number().int().nonnegative(),
  totalUsers: z.number().int().nonnegative(),
  directConversations: z.number().int().nonnegative(),
  groupConversations: z.number().int().nonnegative(),
  recentConversations: z.array(recentConversationSchema),
  activeUsers: z.number().int().nonnegative(),
});

export const userActivitySchema = z.object({
  userId: z.string(),
  userName: z.string().nullable(),
  conversationCount: z.number().int().nonnegative(),
  messageCount: z.number().int().nonnegative(),
  lastActive: z.date().nullable(),
});

export const userWithStatsSchema = z.object({
  userId: z.string(),
  userName: z.string().nullable(),
  userAvatar: z.string().nullable(),
  conversationCount: z.number().int().nonnegative(),
  messageCount: z.number().int().nonnegative(),
  lastActive: z.date().nullable(),
});

export const announcementSchema = z.object({
  id: z.string().uuid(),
  title: z.string().min(1).max(200),
  message: z.string().min(1).max(2000),
  createdBy: z.string(),
  createdAt: z.date(),
});

export const createAnnouncementSchema = z.object({
  title: z.string().min(1).max(200),
  message: z.string().min(1).max(2000),
});

export const reportSchema = z.object({
  id: z.string().uuid(),
  contentType: z.enum(['message', 'conversation', 'user']),
  contentId: z.string(),
  reportedBy: z.string(),
  reason: z.string(),
  status: z.enum(['pending', 'resolved', 'dismissed']),
  createdAt: z.date(),
  resolvedAt: z.date().nullable().optional(),
});

// ============================================================================
// Type Inference
// ============================================================================

export type DashboardStatsSchema = z.infer<typeof dashboardStatsSchema>;
export type UserActivitySchema = z.infer<typeof userActivitySchema>;
export type UserWithStatsSchema = z.infer<typeof userWithStatsSchema>;
export type AnnouncementSchema = z.infer<typeof announcementSchema>;
export type CreateAnnouncementSchema = z.infer<typeof createAnnouncementSchema>;
export type ReportSchema = z.infer<typeof reportSchema>;
