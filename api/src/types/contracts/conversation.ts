/**
 * Conversation Contract
 * Adapted for user-chat microservice (cross-database architecture)
 */

import { z } from 'zod';

// ============================================================================
// TypeScript Interfaces
// ============================================================================

/**
 * Conversation between users (direct or group)
 */
export interface Conversation {
  id: string;
  type: 'direct' | 'group';
  title?: string | null;
  name?: string | null;
  avatarUrl?: string | null;
  createdBy: string; // User ID (String, no FK)
  createdByName?: string | null; // Denormalized
  lastMessageAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date | null;
}

/**
 * Conversation data for creation
 */
export interface CreateConversationInput {
  type: 'direct' | 'group';
  createdBy: string;
  title?: string;
  name?: string;
  avatarUrl?: string;
  createdByName?: string;
}

/**
 * Conversation data for updates
 */
export interface UpdateConversationInput {
  title?: string;
  name?: string;
  avatarUrl?: string;
  lastMessageAt?: Date;
}

/**
 * Conversation list query parameters
 */
export interface ConversationListQuery {
  page?: number;
  pageSize?: number;
  sortBy?: 'updatedAt' | 'lastMessageAt';
  sortOrder?: 'asc' | 'desc';
  search?: string;
  userId?: string;
  type?: 'direct' | 'group';
  status?: string;
}

// ============================================================================
// Zod Validation Schemas
// ============================================================================

export const conversationSchema = z.object({
  id: z.string().uuid(),
  type: z.enum(['direct', 'group']),
  title: z.string().max(100).nullable().optional(),
  name: z.string().max(100).nullable().optional(),
  avatarUrl: z.string().max(500).nullable().optional(),
  createdBy: z.string(),
  createdByName: z.string().nullable().optional(),
  lastMessageAt: z.date().nullable().optional(),
  createdAt: z.date(),
  updatedAt: z.date(),
  deletedAt: z.date().nullable().optional(),
});

export const createConversationSchema = z.object({
  type: z.enum(['direct', 'group']),
  createdBy: z.string(),
  title: z.string().max(100).optional(),
  name: z.string().max(100).optional(),
  avatarUrl: z.string().max(500).optional(),
  createdByName: z.string().optional(),
});

export const updateConversationSchema = z.object({
  title: z.string().max(100).optional(),
  name: z.string().max(100).optional(),
  avatarUrl: z.string().max(500).optional(),
  lastMessageAt: z.date().optional(),
});

export const conversationListQuerySchema = z.object({
  page: z.number().int().positive().optional(),
  pageSize: z.number().int().positive().max(100).optional(),
  sortBy: z.enum(['updatedAt', 'lastMessageAt']).optional(),
  sortOrder: z.enum(['asc', 'desc']).optional(),
  userId: z.string().optional(),
  type: z.enum(['direct', 'group']).optional(),
  status: z.string().optional(),
});

// ============================================================================
// Type Inference
// ============================================================================

export type ConversationSchema = z.infer<typeof conversationSchema>;
export type CreateConversationSchema = z.infer<typeof createConversationSchema>;
export type UpdateConversationSchema = z.infer<typeof updateConversationSchema>;
export type ConversationListQuerySchema = z.infer<typeof conversationListQuerySchema>;
