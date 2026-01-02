/**
 * Message Contract
 * Adapted for user-chat microservice (cross-database architecture)
 */

import { z } from 'zod';

// ============================================================================
// TypeScript Interfaces
// ============================================================================

export interface MessageContent {
  text?: string;
  mediaUrl?: string;
  thumbnailUrl?: string;
  linkUrl?: string;
  linkTitle?: string;
  linkDescription?: string;
  linkImage?: string;
  [key: string]: unknown;
}

export interface Message {
  id: string;
  conversationId: string;
  senderId: string; // User ID (String, no FK)
  senderName?: string | null; // Denormalized
  senderAvatar?: string | null; // Denormalized
  content: MessageContent | unknown;
  type: string; // text | photo | video | link | quick_response
  status: 'sent' | 'delivered' | 'read' | 'failed';
  replyTo?: string | null;
  sentAt: Date;
  deliveredAt?: Date | null;
  readAt?: Date | null;
  deleted: boolean;
  edited: boolean;
  editedAt?: Date | null;
}

export interface CreateMessageInput {
  conversationId: string;
  senderId: string;
  senderName?: string;
  senderAvatar?: string;
  content: MessageContent | unknown;
  contentType?: string; // Will be mapped to 'type' in Prisma
  replyToId?: string;
}

export interface UpdateMessageInput {
  content?: MessageContent | unknown;
  status?: 'sent' | 'delivered' | 'read' | 'failed';
  deliveredAt?: Date;
  readAt?: Date;
}

export interface MessageListQuery {
  page?: number;
  pageSize?: number;
  conversationId?: string;
  senderId?: string;
  status?: 'sent' | 'delivered' | 'read' | 'failed';
  sortBy?: 'sentAt';
  sortOrder?: 'asc' | 'desc';
}

// ============================================================================
// Zod Validation Schemas
// ============================================================================

export const messageContentSchema = z.record(z.unknown());

export const messageSchema = z.object({
  id: z.string().uuid(),
  conversationId: z.string().uuid(),
  senderId: z.string(),
  senderName: z.string().nullable().optional(),
  senderAvatar: z.string().nullable().optional(),
  content: z.unknown(),
  contentType: z.string(),
  status: z.enum(['sent', 'delivered', 'read', 'failed']),
  replyToId: z.string().uuid().nullable().optional(),
  sentAt: z.date(),
  deliveredAt: z.date().nullable().optional(),
  readAt: z.date().nullable().optional(),
  deletedAt: z.date().nullable().optional(),
  edited: z.boolean(),
  editedAt: z.date().nullable().optional(),
});

export const createMessageSchema = z.object({
  conversationId: z.string().uuid(),
  senderId: z.string(),
  senderName: z.string().optional(),
  senderAvatar: z.string().optional(),
  content: z.unknown(),
  contentType: z.string().optional(),
  replyToId: z.string().uuid().optional(),
});

export const updateMessageSchema = z.object({
  content: z.unknown().optional(),
  status: z.enum(['sent', 'delivered', 'read', 'failed']).optional(),
  deliveredAt: z.date().optional(),
  readAt: z.date().optional(),
});

export const messageListQuerySchema = z.object({
  page: z.number().int().positive().optional(),
  pageSize: z.number().int().positive().max(100).optional(),
  conversationId: z.string().uuid().optional(),
  senderId: z.string().optional(),
  status: z.enum(['sent', 'delivered', 'read', 'failed']).optional(),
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
