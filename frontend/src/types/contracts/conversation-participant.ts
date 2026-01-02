/**
 * ConversationParticipant Contract
 * Auto-generated from specification by generate-contracts agent
 *
 * Users participating in a conversation
 */

import { z } from 'zod';

// ============================================================================
// TypeScript Interfaces
// ============================================================================

/**
 * Users participating in a conversation
 */
export interface ConversationParticipant {
  /** Unique identifier */
  id: string;

  /** Conversation identifier */
  conversationId: string;

  /** User identifier */
  userId: string;

  /** Participant role */
  role: 'admin' | 'member';

  /** Join timestamp */
  joinedAt: Date;

  /** Leave timestamp */
  leftAt?: Date | null;

  /** Muted flag */
  muted: boolean;

  /** Muted until timestamp */
  mutedUntil?: Date | null;
}

/**
 * ConversationParticipant data for creation
 */
export interface CreateConversationParticipantInput {
  conversationId: string;
  userId: string;
  role: 'admin' | 'member';
  muted?: boolean;
  mutedUntil?: Date;
}

/**
 * ConversationParticipant data for updates
 */
export interface UpdateConversationParticipantInput {
  role?: 'admin' | 'member';
  muted?: boolean;
  mutedUntil?: Date;
  leftAt?: Date;
}

/**
 * ConversationParticipant list query parameters
 */
export interface ConversationParticipantListQuery {
  conversationId?: string;
  userId?: string;
}

// ============================================================================
// Zod Validation Schemas
// ============================================================================

/**
 * Full ConversationParticipant schema
 */
export const conversationParticipantSchema = z.object({
  id: z.string().uuid(),
  conversationId: z.string().uuid(),
  userId: z.string().uuid(),
  role: z.enum(['admin', 'member']),
  joinedAt: z.date(),
  leftAt: z.date().nullable().optional(),
  muted: z.boolean(),
  mutedUntil: z.date().nullable().optional(),
});

/**
 * Create ConversationParticipant validation schema
 */
export const createConversationParticipantSchema = z.object({
  conversationId: z.string().uuid(),
  userId: z.string().uuid(),
  role: z.enum(['admin', 'member']),
  muted: z.boolean().optional(),
  mutedUntil: z.date().optional(),
});

/**
 * Update ConversationParticipant validation schema
 */
export const updateConversationParticipantSchema = z.object({
  role: z.enum(['admin', 'member']).optional(),
  muted: z.boolean().optional(),
  mutedUntil: z.date().optional(),
  leftAt: z.date().optional(),
});

/**
 * ConversationParticipant list query parameters schema
 */
export const conversationParticipantListQuerySchema = z.object({
  conversationId: z.string().uuid().optional(),
  userId: z.string().uuid().optional(),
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
export type ConversationParticipantListQuerySchema = z.infer<
  typeof conversationParticipantListQuerySchema
>;

// ============================================================================
// Validation Helpers
// ============================================================================

export class ConversationParticipantValidator {
  /**
   * Validate a full conversation participant object
   */
  static validate(data: unknown): ConversationParticipant {
    return conversationParticipantSchema.parse(data) as ConversationParticipant;
  }

  /**
   * Validate conversation participant creation input
   */
  static validateCreate(data: unknown): CreateConversationParticipantInput {
    return createConversationParticipantSchema.parse(data) as CreateConversationParticipantInput;
  }

  /**
   * Validate conversation participant update input
   */
  static validateUpdate(data: unknown): UpdateConversationParticipantInput {
    return updateConversationParticipantSchema.parse(data) as UpdateConversationParticipantInput;
  }

  /**
   * Safe validation
   */
  static safeValidate(data: unknown) {
    return conversationParticipantSchema.safeParse(data);
  }

  /**
   * Safe validation for create
   */
  static safeValidateCreate(data: unknown) {
    return createConversationParticipantSchema.safeParse(data);
  }

  /**
   * Safe validation for update
   */
  static safeValidateUpdate(data: unknown) {
    return updateConversationParticipantSchema.safeParse(data);
  }
}
