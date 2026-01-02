/**
 * Message Service
 * Adapted for user-chat microservice (cross-database architecture)
 *
 * Business logic for message creation, editing, status updates, and reactions
 */

import { messageRepository } from '../repositories/message.repository.js';
import { messageReactionRepository } from '../repositories/message-reaction.repository.js';
import { conversationRepository } from '../repositories/conversation.repository.js';
import type {
  Message,
  CreateMessageInput,
  UpdateMessageInput,
  MessageReaction,
  CreateMessageReactionInput,
} from '../contracts.js';
import { checkUserBlock, getUserProfile } from '../utils/user-core-client.js';

export class MessageService {
  /**
   * Send a message in a conversation
   */
  async sendMessage(
    conversationId: string,
    senderId: string,
    content: unknown,
    contentType: string = 'text',
    replyToId?: string,
    token?: string
  ): Promise<Message> {
    // Validate reply-to if provided
    if (replyToId) {
      const replyMessage = await messageRepository.findById(replyToId);
      if (!replyMessage) {
        throw new Error('Reply-to message not found');
      }
      if (replyMessage.conversationId !== conversationId) {
        throw new Error('Reply-to message is not in this conversation');
      }
    }

    // Get sender profile for denormalization
    let senderProfile;
    if (token) {
      try {
        senderProfile = await getUserProfile(senderId, token);
      } catch {
        // Continue without profile if unavailable
      }
    }

    // Create message
    const input: CreateMessageInput = {
      conversationId,
      senderId,
      senderName: (senderProfile?.displayName ?? undefined) as string | undefined,
      senderAvatar: (senderProfile?.avatarUrl ?? undefined) as string | undefined,
      content,
      contentType,
      replyToId,
    };

    const message = await messageRepository.create(input);

    // Update conversation's lastMessageAt
    await conversationRepository.updateLastMessageAt(conversationId, message.sentAt);

    return message as Message;
  }

  /**
   * Edit a message
   */
  async editMessage(messageId: string, senderId: string, newContent: unknown): Promise<Message> {
    const message = await messageRepository.findById(messageId);
    if (!message) {
      throw new Error('Message not found');
    }

    if (message.senderId !== senderId) {
      throw new Error('You can only edit your own messages');
    }

    const updated = await messageRepository.update(messageId, {
      content: newContent,
    });

    if (!updated) {
      throw new Error('Failed to update message');
    }

    return updated as Message;
  }

  /**
   * Delete a message (soft delete)
   */
  async deleteMessage(messageId: string, senderId: string): Promise<void> {
    const message = await messageRepository.findById(messageId);
    if (!message) {
      throw new Error('Message not found');
    }

    if (message.senderId !== senderId) {
      throw new Error('You can only delete your own messages');
    }

    await messageRepository.softDelete(messageId);
  }

  /**
   * Update message status
   */
  async updateMessageStatus(
    messageId: string,
    status: 'sent' | 'delivered' | 'read' | 'failed'
  ): Promise<Message> {
    const message = await messageRepository.findById(messageId);
    if (!message) {
      throw new Error('Message not found');
    }

    const updates: UpdateMessageInput = { status };

    if (status === 'delivered') {
      updates.deliveredAt = new Date();
    } else if (status === 'read') {
      updates.readAt = new Date();
      if (!message.deliveredAt) {
        updates.deliveredAt = new Date();
      }
    }

    const updated = await messageRepository.update(messageId, updates);
    if (!updated) {
      throw new Error('Failed to update message status');
    }

    return updated as Message;
  }

  /**
   * Mark message as delivered
   */
  async markAsDelivered(messageId: string): Promise<Message> {
    return await this.updateMessageStatus(messageId, 'delivered');
  }

  /**
   * Mark message as read
   */
  async markAsRead(messageId: string): Promise<Message> {
    return await this.updateMessageStatus(messageId, 'read');
  }

  /**
   * Mark all messages in conversation as read
   */
  async markConversationAsRead(conversationId: string, userId: string): Promise<number> {
    return await messageRepository.markConversationAsRead(conversationId, userId);
  }

  /**
   * Get messages in a conversation
   */
  async getConversationMessages(
    conversationId: string,
    limit = 50,
    beforeMessageId?: string
  ): Promise<Message[]> {
    const messages = await messageRepository.findByConversation(
      conversationId,
      limit,
      beforeMessageId
    );

    return messages as Message[];
  }

  /**
   * Add a reaction to a message
   */
  async addReaction(
    messageId: string,
    userId: string,
    emoji: string,
    token?: string
  ): Promise<MessageReaction> {
    const message = await messageRepository.findById(messageId);
    if (!message) {
      throw new Error('Message not found');
    }

    // Check if user already reacted with this emoji
    const existing = await messageReactionRepository.findByMessageUserEmoji(
      messageId,
      userId,
      emoji
    );

    if (existing) {
      throw new Error('You already reacted with this emoji');
    }

    // Get user profile for denormalization
    let userProfile;
    if (token) {
      try {
        userProfile = await getUserProfile(userId, token);
      } catch {
        // Continue without profile if unavailable
      }
    }

    const input: CreateMessageReactionInput = {
      messageId,
      userId,
      userName: (userProfile?.displayName ?? undefined) as string | undefined,
      userAvatar: (userProfile?.avatarUrl ?? undefined) as string | undefined,
      emoji,
    };

    return await messageReactionRepository.create(input);
  }

  /**
   * Remove a reaction from a message
   */
  async removeReaction(messageId: string, userId: string, emoji: string): Promise<void> {
    const reaction = await messageReactionRepository.findByMessageUserEmoji(
      messageId,
      userId,
      emoji
    );

    if (!reaction) {
      throw new Error('Reaction not found');
    }

    if (reaction.userId !== userId) {
      throw new Error('You can only remove your own reactions');
    }

    await messageReactionRepository.delete(reaction.id);
  }

  /**
   * Toggle reaction (add if doesn't exist, remove if exists)
   */
  async toggleReaction(
    messageId: string,
    userId: string,
    emoji: string,
    token?: string
  ): Promise<{ action: 'added' | 'removed'; reaction: MessageReaction | null }> {
    const existing = await messageReactionRepository.findByMessageUserEmoji(
      messageId,
      userId,
      emoji
    );

    if (existing) {
      await messageReactionRepository.delete(existing.id);
      return { action: 'removed', reaction: null };
    } else {
      let userProfile;
      if (token) {
        try {
          userProfile = await getUserProfile(userId, token);
        } catch {
          // Continue without profile
        }
      }

      const reaction = await messageReactionRepository.create({
        messageId,
        userId,
        userName: (userProfile?.displayName ?? undefined) as string | undefined,
        userAvatar: (userProfile?.avatarUrl ?? undefined) as string | undefined,
        emoji,
      });

      return { action: 'added', reaction };
    }
  }

  /**
   * Get reactions for a message
   */
  async getMessageReactions(messageId: string): Promise<MessageReaction[]> {
    return await messageReactionRepository.findByMessage(messageId);
  }

  /**
   * Get grouped reactions for a message
   */
  async getGroupedReactions(messageId: string) {
    return await messageReactionRepository.getGroupedReactions(messageId);
  }

  /**
   * Get reaction by ID
   */
  async getReactionById(reactionId: string): Promise<MessageReaction | null> {
    return await messageReactionRepository.findById(reactionId);
  }

  /**
   * Delete reaction by ID
   */
  async deleteReactionById(reactionId: string): Promise<void> {
    await messageReactionRepository.delete(reactionId);
  }

  /**
   * Check if user can send message (not blocked by recipients)
   */
  async canSendMessage(
    senderId: string,
    recipientIds: string[],
    token: string
  ): Promise<{ canSend: boolean; blockedBy?: string }> {
    for (const recipientId of recipientIds) {
      const isBlocked = await checkUserBlock(senderId, recipientId, token);
      if (isBlocked) {
        return { canSend: false, blockedBy: recipientId };
      }
    }

    return { canSend: true };
  }

  /**
   * Count unread messages in conversation
   */
  async countUnread(conversationId: string, userId: string): Promise<number> {
    return await messageRepository.countUnread(conversationId, userId);
  }

  /**
   * Get message by ID
   */
  async getMessageById(messageId: string): Promise<Message | null> {
    const message = await messageRepository.findById(messageId);
    return message as Message | null;
  }

  /**
   * Search messages in conversation
   */
  async searchInConversation(
    conversationId: string,
    searchTerm: string,
    limit = 20
  ): Promise<Message[]> {
    return (await messageRepository.searchInConversation(
      conversationId,
      searchTerm,
      limit
    )) as Message[];
  }
}

export const messageService = new MessageService();
