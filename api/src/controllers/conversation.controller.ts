/**
 * Conversation Controller
 * Adapted for user-chat microservice with Fastify
 */

import type { FastifyRequest, FastifyReply } from 'fastify';
import { conversationService } from '../services/index.js';
import type {
  CreateConversationWithParticipantsInput,
  UpdateConversationInput,
} from '../services/conversation.service.js';

export class ConversationController {
  /**
   * List conversations for authenticated user
   */
  async list(request: FastifyRequest, reply: FastifyReply) {
    try {
      const userId = request.userId!; // Safe - checked by preHandler

      const conversations = await conversationService.getUserConversations(userId);

      return reply.success(conversations);
    } catch (error) {
      request.log.error(error);
      return reply.internalError('Failed to fetch conversations');
    }
  }

  /**
   * Get conversation by ID
   */
  async getById(request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) {
    try {
      const { id } = request.params;
      const conversation = await conversationService.getConversationWithParticipants(id);

      if (!conversation) {
        return reply.notFound('Conversation not found');
      }

      return reply.success(conversation);
    } catch (error) {
      request.log.error(error);
      return reply.internalError('Failed to fetch conversation');
    }
  }

  /**
   * Create a new conversation
   */
  async create(
    request: FastifyRequest<{ Body: CreateConversationWithParticipantsInput }>,
    reply: FastifyReply
  ) {
    const userId = request.userId!; // Safe - checked by preHandler

    const token = request.headers.authorization?.replace('Bearer ', '') || '';
    const input = { ...request.body, createdBy: userId };

    const conversation = await conversationService.createConversation(input, token);

    return reply.created(conversation);
  }

  /**
   * Update conversation
   */
  async update(
    request: FastifyRequest<{ Params: { id: string }; Body: UpdateConversationInput }>,
    reply: FastifyReply
  ) {
    const userId = request.userId!; // Safe - checked by preHandler

    const { id } = request.params;
    const conversation = await conversationService.updateConversation(id, userId, request.body);

    return reply.success(conversation);
  }

  /**
   * Pin conversation
   */
  async pin(request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) {
    const userId = request.userId!; // Safe - checked by preHandler

    const { id } = request.params;
    await conversationService.pinConversation(id, userId);

    return reply.success({ message: 'Conversation pinned' });
  }

  /**
   * Archive conversation
   */
  async archive(request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) {
    const userId = request.userId!; // Safe - checked by preHandler

    const { id } = request.params;
    await conversationService.archiveConversation(id, userId);

    return reply.success({ message: 'Conversation archived' });
  }

  /**
   * Mute conversation
   */
  async mute(
    request: FastifyRequest<{ Params: { id: string }; Body: { mutedUntil?: string } }>,
    reply: FastifyReply
  ) {
    const userId = request.userId!; // Safe - checked by preHandler

    const { id } = request.params;
    const mutedUntil = request.body.mutedUntil ? new Date(request.body.mutedUntil) : undefined;

    await conversationService.muteConversation(id, userId, mutedUntil);

    return reply.success({ message: 'Conversation muted' });
  }

  /**
   * Delete conversation
   */
  async delete(request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) {
    const userId = request.userId!; // Safe - checked by preHandler

    const { id } = request.params;
    const result = await conversationService.deleteConversation(id, userId);

    return reply.success(result);
  }

  /**
   * Get pending conversation requests
   */
  async getRequests(request: FastifyRequest, reply: FastifyReply) {
    try {
      const userId = request.userId!; // Safe - checked by preHandler

      const requests = await conversationService.getPendingRequests(userId);

      return reply.success(requests);
    } catch (error) {
      request.log.error(error);
      return reply.internalError('Failed to fetch requests');
    }
  }

  /**
   * Accept conversation request
   */
  async acceptRequest(request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) {
    try {
      const userId = request.userId!; // Safe - checked by preHandler

      const { id } = request.params;
      await conversationService.acceptRequest(id, userId);

      return reply.success({ message: 'Request accepted' });
    } catch (error) {
      request.log.error(error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to accept request';
      return reply.badRequest(errorMessage);
    }
  }

  /**
   * Decline conversation request
   */
  async declineRequest(request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) {
    try {
      const userId = request.userId!; // Safe - checked by preHandler

      const { id } = request.params;
      await conversationService.declineRequest(id, userId);

      return reply.success({ message: 'Request declined' });
    } catch (error) {
      request.log.error(error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to decline request';
      return reply.badRequest(errorMessage);
    }
  }
}

export const conversationController = new ConversationController();
