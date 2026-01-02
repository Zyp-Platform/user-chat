/**
 * Message Controller
 * Adapted for user-chat microservice with Fastify
 */

import type { FastifyRequest, FastifyReply } from 'fastify';
import { messageService } from '../services/index.js';
import { mapMessageToContract, mapMessagesToContract } from '../utils/message-mapper.js';

export class MessageController {
  /**
   * List messages in a conversation
   */
  async list(
    request: FastifyRequest<{
      Querystring: { conversationId: string; limit?: string; before?: string };
    }>,
    reply: FastifyReply
  ) {
    try {
      const { conversationId, limit, before } = request.query;
      const messages = await messageService.getConversationMessages(
        conversationId,
        limit ? parseInt(limit) : 50,
        before
      );

      return reply.success(mapMessagesToContract(messages));
    } catch (error) {
      request.log.error(error);
      return reply.internalError('Failed to fetch messages');
    }
  }

  /**
   * Get message by ID
   */
  async getById(request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) {
    try {
      const { id } = request.params;
      const message = await messageService.getMessageById(id);

      if (!message) {
        return reply.notFound('Message not found');
      }

      return reply.success(mapMessageToContract(message));
    } catch (error) {
      request.log.error(error);
      return reply.internalError('Failed to fetch message');
    }
  }

  /**
   * Send a message
   */
  async create(
    request: FastifyRequest<{
      Body: { conversationId: string; content: unknown; contentType?: string; replyToId?: string };
    }>,
    reply: FastifyReply
  ) {
    try {
      const userId = request.userId!; // Safe - checked by preHandler

      const token = request.headers.authorization?.replace('Bearer ', '') || '';
      const { conversationId, content, contentType, replyToId } = request.body;

      const message = await messageService.sendMessage(
        conversationId,
        userId,
        content,
        contentType || 'text',
        replyToId,
        token
      );

      return reply.created(mapMessageToContract(message));
    } catch (error) {
      request.log.error(error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to send message';
      return reply.badRequest(errorMessage);
    }
  }

  /**
   * Update message
   */
  async update(
    request: FastifyRequest<{ Params: { id: string }; Body: { content: unknown } }>,
    reply: FastifyReply
  ) {
    try {
      const userId = request.userId!; // Safe - checked by preHandler

      const { id } = request.params;
      const { content } = request.body;

      const message = await messageService.editMessage(id, userId, content);

      return reply.success(mapMessageToContract(message));
    } catch (error) {
      request.log.error(error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to update message';

      // Return 404 for non-existent message
      if (errorMessage.includes('Message not found')) {
        return reply.notFound(errorMessage);
      }

      return reply.badRequest(errorMessage);
    }
  }

  /**
   * Delete message
   */
  async delete(request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) {
    try {
      const userId = request.userId!; // Safe - checked by preHandler

      const { id } = request.params;
      await messageService.deleteMessage(id, userId);

      return reply.success({ message: 'Message deleted successfully' });
    } catch (error) {
      request.log.error(error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to delete message';

      // Return 404 for non-existent message
      if (errorMessage.includes('Message not found')) {
        return reply.notFound(errorMessage);
      }

      return reply.badRequest(errorMessage);
    }
  }

  /**
   * Mark message as read
   */
  async markAsRead(request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) {
    try {
      const { id } = request.params;
      const message = await messageService.markAsRead(id);

      return reply.success(mapMessageToContract(message));
    } catch (error) {
      request.log.error(error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to mark as read';
      return reply.badRequest(errorMessage);
    }
  }

  /**
   * Mark conversation as read
   */
  async markConversationAsRead(
    request: FastifyRequest<{ Body: { conversationId: string } }>,
    reply: FastifyReply
  ) {
    try {
      const userId = request.userId!; // Safe - checked by preHandler

      const { conversationId } = request.body;
      const count = await messageService.markConversationAsRead(conversationId, userId);

      return reply.success({ marked: count });
    } catch (error) {
      request.log.error(error);
      return reply.internalError('Failed to mark as read');
    }
  }
}

export const messageController = new MessageController();
