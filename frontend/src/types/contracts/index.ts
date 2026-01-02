/**
 * Contracts Index - User Chat Frontend
 * Re-exports conversation and message-related contracts
 */

// User Contract
export type {
  User,
  CreateUserInput,
  UpdateUserInput,
  UserResponse,
  UserListItem,
  UserListQuery,
  UserSettings,
  UserSchema,
  CreateUserSchema,
  UpdateUserSchema,
  UserResponseSchema,
} from './user';

export {
  userSchema,
  createUserSchema,
  updateUserSchema,
  userResponseSchema,
  userListQuerySchema,
  userSettingsSchema,
  phoneNumberSchema,
  displayNameSchema,
  UserValidator,
} from './user';

// Conversation Contract
export type {
  Conversation,
  CreateConversationInput,
  UpdateConversationInput,
  ConversationListQuery,
  ConversationListItem,
  ConversationSchema,
  CreateConversationSchema,
  UpdateConversationSchema,
  ConversationListQuerySchema,
} from './conversation';

export {
  conversationSchema,
  createConversationSchema,
  updateConversationSchema,
  conversationListQuerySchema,
  ConversationValidator,
} from './conversation';

// ConversationParticipant Contract
export type {
  ConversationParticipant,
  CreateConversationParticipantInput,
  UpdateConversationParticipantInput,
  ConversationParticipantListQuery,
  ConversationParticipantSchema,
  CreateConversationParticipantSchema,
  UpdateConversationParticipantSchema,
  ConversationParticipantListQuerySchema,
} from './conversation-participant';

export {
  conversationParticipantSchema,
  createConversationParticipantSchema,
  updateConversationParticipantSchema,
  conversationParticipantListQuerySchema,
  ConversationParticipantValidator,
} from './conversation-participant';

// Message Contract
export type {
  Message,
  MessageContent,
  CreateMessageInput,
  UpdateMessageInput,
  MessageListQuery,
  MessageSchema,
  CreateMessageSchema,
  UpdateMessageSchema,
  MessageListQuerySchema,
} from './message';

export {
  messageSchema,
  createMessageSchema,
  updateMessageSchema,
  messageListQuerySchema,
  messageContentSchema,
  MessageValidator,
} from './message';

// MessageReaction Contract
export type {
  MessageReaction,
  CreateMessageReactionInput,
  MessageReactionListQuery,
  MessageReactionSchema,
  CreateMessageReactionSchema,
  MessageReactionListQuerySchema,
} from './message-reaction';

export {
  messageReactionSchema,
  createMessageReactionSchema,
  messageReactionListQuerySchema,
  MessageReactionValidator,
} from './message-reaction';

// UserBlock Contract
export type {
  UserBlock,
  CreateUserBlockInput,
  UserBlockListQuery,
  UserBlockSchema,
  CreateUserBlockSchema,
  UserBlockListQuerySchema,
} from './user-block';

export {
  userBlockSchema,
  createUserBlockSchema,
  userBlockListQuerySchema,
  UserBlockValidator,
} from './user-block';

// Common Types & Utilities
export type ApiResponse<T> =
  | {
      success: true;
      data: T;
      message?: string;
    }
  | {
      success: false;
      error: string;
      message: string;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      details?: Record<string, any>;
    };

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface ListQueryParams {
  page?: number;
  pageSize?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface ValidationError {
  field: string;
  message: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  value?: any;
}
