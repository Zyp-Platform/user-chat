/**
 * Conversation Participant Contract
 * Adapted for user-chat microservice (cross-database architecture)
 */

import { z } from 'zod';

// ============================================================================
// TypeScript Interfaces
// ============================================================================

export interface ConversationParticipant {
  id: string;
  conversationId: string;
  userId: string; // User ID (String, no FK)
  userName?: string | null; // Denormalized
  userAvatar?: string | null; // Denormalized
  role: 'admin' | 'member';
  joinedAt: Date;
  leftAt?: Date | null;
  lastReadAt?: Date | null;
  muted: boolean;
  mutedUntil?: Date | null;
  pinned: boolean;
  archived: boolean;
  status: string; // pending | accepted | declined
}

export interface CreateConversationParticipantInput {
  conversationId: string;
  userId: string;
  userName?: string;
  userAvatar?: string;
  role?: 'admin' | 'member';
  muted?: boolean;
  mutedUntil?: Date;
  pinned?: boolean;
  archived?: boolean;
  status?: string;
}

export interface UpdateConversationParticipantInput {
  role?: 'admin' | 'member';
  lastReadAt?: Date;
  muted?: boolean;
  mutedUntil?: Date;
  pinned?: boolean;
  archived?: boolean;
  status?: string;
  leftAt?: Date;
}

export interface ConversationParticipantListQuery {
  conversationId?: string;
  userId?: string;
  role?: 'admin' | 'member';
  status?: string;
}

// ============================================================================
// Zod Validation Schemas
// ============================================================================

export const conversationParticipantSchema = z.object({
  id: z.string().uuid(),
  conversationId: z.string().uuid(),
  userId: z.string(),
  userName: z.string().nullable().optional(),
  userAvatar: z.string().nullable().optional(),
  role: z.enum(['admin', 'member']),
  joinedAt: z.date(),
  leftAt: z.date().nullable().optional(),
  lastReadAt: z.date().nullable().optional(),
  muted: z.boolean(),
  mutedUntil: z.date().nullable().optional(),
  pinned: z.boolean(),
  archived: z.boolean(),
  status: z.string(),
});

export const createConversationParticipantSchema = z.object({
  conversationId: z.string().uuid(),
  userId: z.string(),
  userName: z.string().optional(),
  userAvatar: z.string().optional(),
  role: z.enum(['admin', 'member']).optional(),
  muted: z.boolean().optional(),
  mutedUntil: z.date().optional(),
  pinned: z.boolean().optional(),
  archived: z.boolean().optional(),
  status: z.string().optional(),
});

export const updateConversationParticipantSchema = z.object({
  role: z.enum(['admin', 'member']).optional(),
  lastReadAt: z.date().optional(),
  muted: z.boolean().optional(),
  mutedUntil: z.date().optional(),
  pinned: z.boolean().optional(),
  archived: z.boolean().optional(),
  status: z.string().optional(),
  leftAt: z.date().optional(),
});

// ============================================================================
// Type Inference
// ============================================================================

export type ConversationParticipantSchema = z.infer<typeof conversationParticipantSchema>;
export type CreateConversationParticipantSchema = z.infer<
  typeof createConversationParticipantSchema
>;
export type UpdateConversationParticipantSchema = z.infer<
  typeof updateConversationParticipantSchema
>;
