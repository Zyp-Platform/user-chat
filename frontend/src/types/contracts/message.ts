/**
 * Message Contract
 * Auto-generated from specification by generate-contracts agent
 *
 * Message within a conversation
 */

import { z } from 'zod';

// ============================================================================
// TypeScript Interfaces
// ============================================================================

/**
 * Message content structure for different message types
 */
export interface MessageContent {
  text?: string;
  mediaUrl?: string;
  thumbnailUrl?: string;
  linkUrl?: string;
  linkTitle?: string;
  linkDescription?: string;
  linkImage?: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  [key: string]: any;
}

/**
 * Message within a conversation
 */
export interface Message {
  /** Unique message identifier */
  id: string;

  /** Conversation this message belongs to */
  conversationId: string;

  /** User who sent the message */
  senderId: string;

  /** Message type */
  type: 'text' | 'photo' | 'video' | 'link' | 'quick_response';

  /** Message content (text, media URLs, link preview, etc.) */
  content: MessageContent;

  /** Message ID this is replying to */
  replyTo?: string | null;

  /** Message delivery status */
  status: 'sent' | 'delivered' | 'read';

  /** Message sent timestamp */
  sentAt: Date;

  /** Message delivered timestamp */
  deliveredAt?: Date | null;

  /** Message read timestamp */
  readAt?: Date | null;

  /** Soft delete flag */
  deleted: boolean;

  /** Edit flag */
  edited: boolean;

  /** Edit timestamp */
  editedAt?: Date | null;

  /** Message reactions (for enhanced UI) */
  reactions?: MessageReaction[];

  /** Replied-to message (for enhanced UI) */
  replyToMessage?: Message | null;

  /** Sender information (for enhanced UI) */
  sender?: {
    id: string;
    displayName: string;
    avatarUrl?: string | null;
  };
}

/**
 * Message reaction
 */
export interface MessageReaction {
  id: string;
  messageId: string;
  userId: string;
  emoji: string;
  createdAt: Date;
  user?: {
    id: string;
    displayName: string;
  };
}

/**
 * Message data for creation
 */
export interface CreateMessageInput {
  conversationId: string;
  senderId: string;
  type: 'text' | 'photo' | 'video' | 'link' | 'quick_response';
  content: MessageContent;
  replyTo?: string;
}

/**
 * Message data for updates
 */
export interface UpdateMessageInput {
  content?: MessageContent;
  status?: 'sent' | 'delivered' | 'read';
  deliveredAt?: Date;
  readAt?: Date;
}

/**
 * Message list query parameters
 */
export interface MessageListQuery {
  page?: number;
  pageSize?: number;
  conversationId?: string;
  senderId?: string;
  status?: 'sent' | 'delivered' | 'read';
  sortBy?: 'sentAt';
  sortOrder?: 'asc' | 'desc';
}

// ============================================================================
// Zod Validation Schemas
// ============================================================================

/**
 * Message content schema
 */
export const messageContentSchema = z.record(z.string(), z.any());

/**
 * Full Message schema
 */
export const messageSchema = z.object({
  id: z.string().uuid(),
  conversationId: z.string().uuid(),
  senderId: z.string().uuid(),
  type: z.enum(['text', 'photo', 'video', 'link', 'quick_response']),
  content: messageContentSchema,
  replyTo: z.string().uuid().nullable().optional(),
  status: z.enum(['sent', 'delivered', 'read']),
  sentAt: z.date(),
  deliveredAt: z.date().nullable().optional(),
  readAt: z.date().nullable().optional(),
  deleted: z.boolean(),
  edited: z.boolean(),
  editedAt: z.date().nullable().optional(),
});

/**
 * Create Message validation schema
 */
export const createMessageSchema = z.object({
  conversationId: z.string().uuid(),
  senderId: z.string().uuid(),
  type: z.enum(['text', 'photo', 'video', 'link', 'quick_response']),
  content: messageContentSchema,
  replyTo: z.string().uuid().optional(),
});

/**
 * Update Message validation schema
 */
export const updateMessageSchema = z.object({
  content: messageContentSchema.optional(),
  status: z.enum(['sent', 'delivered', 'read']).optional(),
  deliveredAt: z.date().optional(),
  readAt: z.date().optional(),
});

/**
 * Message list query parameters schema
 */
export const messageListQuerySchema = z.object({
  page: z.number().int().positive().optional(),
  pageSize: z.number().int().positive().max(100).optional(),
  conversationId: z.string().uuid().optional(),
  senderId: z.string().uuid().optional(),
  status: z.enum(['sent', 'delivered', 'read']).optional(),
  sortBy: z.enum(['sentAt']).optional(),
  sortOrder: z.enum(['asc', 'desc']).optional(),
});

// ============================================================================
// Type Inference
// ============================================================================

export type MessageSchema = z.infer<typeof messageSchema>;
export type CreateMessageSchema = z.infer<typeof createMessageSchema>;
export type UpdateMessageSchema = z.infer<typeof updateMessageSchema>;
export type MessageListQuerySchema = z.infer<typeof messageListQuerySchema>;

// ============================================================================
// Validation Helpers
// ============================================================================

export class MessageValidator {
  /**
   * Validate a full message object
   */
  static validate(data: unknown): Message {
    return messageSchema.parse(data) as Message;
  }

  /**
   * Validate message creation input
   */
  static validateCreate(data: unknown): CreateMessageInput {
    return createMessageSchema.parse(data) as CreateMessageInput;
  }

  /**
   * Validate message update input
   */
  static validateUpdate(data: unknown): UpdateMessageInput {
    return updateMessageSchema.parse(data) as UpdateMessageInput;
  }

  /**
   * Safe validation
   */
  static safeValidate(data: unknown) {
    return messageSchema.safeParse(data);
  }

  /**
   * Safe validation for create
   */
  static safeValidateCreate(data: unknown) {
    return createMessageSchema.safeParse(data);
  }

  /**
   * Safe validation for update
   */
  static safeValidateUpdate(data: unknown) {
    return updateMessageSchema.safeParse(data);
  }
}
