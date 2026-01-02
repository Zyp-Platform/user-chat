/**
 * MessageReaction Contract
 * Auto-generated from specification by generate-contracts agent
 *
 * Emoji reactions to messages
 */

import { z } from 'zod';

// ============================================================================
// TypeScript Interfaces
// ============================================================================

/**
 * Emoji reactions to messages
 */
export interface MessageReaction {
  /** Unique identifier */
  id: string;

  /** Message being reacted to */
  messageId: string;

  /** User who added the reaction */
  userId: string;

  /** Emoji character */
  emoji: string;

  /** Reaction creation timestamp */
  createdAt: Date;
}

/**
 * MessageReaction data for creation
 */
export interface CreateMessageReactionInput {
  messageId: string;
  userId: string;
  emoji: string;
}

/**
 * MessageReaction list query parameters
 */
export interface MessageReactionListQuery {
  messageId?: string;
}

// ============================================================================
// Zod Validation Schemas
// ============================================================================

/**
 * Full MessageReaction schema
 */
export const messageReactionSchema = z.object({
  id: z.string().uuid(),
  messageId: z.string().uuid(),
  userId: z.string().uuid(),
  emoji: z.string().max(10),
  createdAt: z.date(),
});

/**
 * Create MessageReaction validation schema
 */
export const createMessageReactionSchema = z.object({
  messageId: z.string().uuid(),
  userId: z.string().uuid(),
  emoji: z.string().max(10),
});

/**
 * MessageReaction list query parameters schema
 */
export const messageReactionListQuerySchema = z.object({
  messageId: z.string().uuid().optional(),
});

// ============================================================================
// Type Inference
// ============================================================================

export type MessageReactionSchema = z.infer<typeof messageReactionSchema>;
export type CreateMessageReactionSchema = z.infer<typeof createMessageReactionSchema>;
export type MessageReactionListQuerySchema = z.infer<typeof messageReactionListQuerySchema>;

// ============================================================================
// Validation Helpers
// ============================================================================

export class MessageReactionValidator {
  /**
   * Validate a full message reaction object
   */
  static validate(data: unknown): MessageReaction {
    return messageReactionSchema.parse(data) as MessageReaction;
  }

  /**
   * Validate message reaction creation input
   */
  static validateCreate(data: unknown): CreateMessageReactionInput {
    return createMessageReactionSchema.parse(data) as CreateMessageReactionInput;
  }

  /**
   * Safe validation
   */
  static safeValidate(data: unknown) {
    return messageReactionSchema.safeParse(data);
  }

  /**
   * Safe validation for create
   */
  static safeValidateCreate(data: unknown) {
    return createMessageReactionSchema.safeParse(data);
  }
}
