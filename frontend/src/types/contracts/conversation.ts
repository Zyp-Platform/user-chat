/**
 * Conversation Contract
 * Auto-generated from specification by generate-contracts agent
 *
 * Conversation between users (direct or group)
 */

import { z } from 'zod';

// ============================================================================
// TypeScript Interfaces
// ============================================================================

/**
 * Conversation between users (direct or group)
 */
export interface Conversation {
  /** Unique conversation identifier */
  id: string;

  /** Conversation type */
  type: 'direct' | 'group';

  /** Conversation name (for group chats) */
  name?: string | null;

  /** Group conversation avatar URL */
  avatarUrl?: string | null;

  /** User who created the conversation */
  createdBy: string;

  /** Conversation creation timestamp */
  createdAt: Date;

  /** Last update timestamp */
  updatedAt: Date;

  /** Conversation participants (populated for detail views) */
  participants?: Array<{
    user: {
      id: string;
      displayName: string;
      avatarUrl?: string | null;
    };
  }>;
}

/**
 * Conversation data for creation
 */
export interface CreateConversationInput {
  type: 'direct' | 'group';
  createdBy: string;
  name?: string;
  avatarUrl?: string;
}

/**
 * Conversation data for updates
 */
export interface UpdateConversationInput {
  name?: string;
  avatarUrl?: string;
}

/**
 * Conversation list query parameters
 */
export interface ConversationListQuery {
  page?: number;
  pageSize?: number;
  sortBy?: 'updatedAt';
  sortOrder?: 'asc' | 'desc';
  search?: string;
}

/**
 * Enhanced conversation for list display
 */
export interface ConversationListItem extends Conversation {
  participants?: Array<{
    user: {
      id: string;
      displayName: string;
      avatarUrl?: string | null;
    };
  }>;

  lastMessage?: {
    id: string;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    content: any;
    senderId: string;
    senderName: string;
    sentAt: Date;
    type: string;
  } | null;

  unreadCount?: number;
  lastReadMessageId?: string | null;
}

// ============================================================================
// Zod Validation Schemas
// ============================================================================

/**
 * Full Conversation schema
 */
export const conversationSchema = z.object({
  id: z.string().uuid(),
  type: z.enum(['direct', 'group']),
  name: z.string().max(100).nullable().optional(),
  avatarUrl: z.string().max(500).nullable().optional(),
  createdBy: z.string().uuid(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

/**
 * Create Conversation validation schema
 */
export const createConversationSchema = z.object({
  type: z.enum(['direct', 'group']),
  createdBy: z.string().uuid(),
  name: z.string().max(100).optional(),
  avatarUrl: z.string().max(500).optional(),
});

/**
 * Update Conversation validation schema
 */
export const updateConversationSchema = z.object({
  name: z.string().max(100).optional(),
  avatarUrl: z.string().max(500).optional(),
});

/**
 * Conversation list query parameters schema
 */
export const conversationListQuerySchema = z.object({
  page: z.number().int().positive().optional(),
  pageSize: z.number().int().positive().max(100).optional(),
  sortBy: z.enum(['updatedAt']).optional(),
  sortOrder: z.enum(['asc', 'desc']).optional(),
});

// ============================================================================
// Type Inference
// ============================================================================

export type ConversationSchema = z.infer<typeof conversationSchema>;
export type CreateConversationSchema = z.infer<typeof createConversationSchema>;
export type UpdateConversationSchema = z.infer<typeof updateConversationSchema>;
export type ConversationListQuerySchema = z.infer<typeof conversationListQuerySchema>;

// ============================================================================
// Validation Helpers
// ============================================================================

export class ConversationValidator {
  /**
   * Validate a full conversation object
   */
  static validate(data: unknown): Conversation {
    return conversationSchema.parse(data) as Conversation;
  }

  /**
   * Validate conversation creation input
   */
  static validateCreate(data: unknown): CreateConversationInput {
    return createConversationSchema.parse(data) as CreateConversationInput;
  }

  /**
   * Validate conversation update input
   */
  static validateUpdate(data: unknown): UpdateConversationInput {
    return updateConversationSchema.parse(data) as UpdateConversationInput;
  }

  /**
   * Safe validation
   */
  static safeValidate(data: unknown) {
    return conversationSchema.safeParse(data);
  }

  /**
   * Safe validation for create
   */
  static safeValidateCreate(data: unknown) {
    return createConversationSchema.safeParse(data);
  }

  /**
   * Safe validation for update
   */
  static safeValidateUpdate(data: unknown) {
    return updateConversationSchema.safeParse(data);
  }
}
