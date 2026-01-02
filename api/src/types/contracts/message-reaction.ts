/**
 * Message Reaction Contract
 * Adapted for user-chat microservice (cross-database architecture)
 */

import { z } from 'zod';

// ============================================================================
// TypeScript Interfaces
// ============================================================================

export interface MessageReaction {
  id: string;
  messageId: string;
  userId: string; // User ID (String, no FK)
  userName?: string | null; // Denormalized
  userAvatar?: string | null; // Denormalized
  emoji: string;
  createdAt: Date;
}

export interface CreateMessageReactionInput {
  messageId: string;
  userId: string;
  userName?: string;
  userAvatar?: string;
  emoji: string;
}

export interface MessageReactionListQuery {
  messageId?: string;
  userId?: string;
}

// ============================================================================
// Zod Validation Schemas
// ============================================================================

export const messageReactionSchema = z.object({
  id: z.string().uuid(),
  messageId: z.string().uuid(),
  userId: z.string(),
  userName: z.string().nullable().optional(),
  userAvatar: z.string().nullable().optional(),
  emoji: z.string(),
  createdAt: z.date(),
});

export const createMessageReactionSchema = z.object({
  messageId: z.string().uuid(),
  userId: z.string(),
  userName: z.string().optional(),
  userAvatar: z.string().optional(),
  emoji: z.string(),
});

export const messageReactionListQuerySchema = z.object({
  messageId: z.string().uuid().optional(),
  userId: z.string().optional(),
});

// ============================================================================
// Type Inference
// ============================================================================

export type MessageReactionSchema = z.infer<typeof messageReactionSchema>;
export type CreateMessageReactionSchema = z.infer<typeof createMessageReactionSchema>;
export type MessageReactionListQuerySchema = z.infer<typeof messageReactionListQuerySchema>;
