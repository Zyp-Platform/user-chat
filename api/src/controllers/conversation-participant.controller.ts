/**
 * ConversationParticipant Controller
 * Adapted for user-chat microservice with Fastify
 */

import type { FastifyRequest, FastifyReply } from 'fastify';
import { conversationService } from '../services/index.js';

export class ConversationParticipantController {
  /**
   * Add participant to conversation
   */
  async create(
    request: FastifyRequest<{ Body: { conversationId: string; userId: string } }>,
    reply: FastifyReply
  ) {
    try {
      const currentUserId = request.userId!; // Safe - checked by preHandler

      const token = request.headers.authorization?.replace('Bearer ', '') || '';
      const { conversationId, userId } = request.body;

      const participant = await conversationService.addParticipant(
        conversationId,
        currentUserId,
        userId,
        token
      );

      return reply.created(participant);
    } catch (error) {
      request.log.error(error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to add participant';
      return reply.badRequest(errorMessage);
    }
  }

  /**
   * Remove participant from conversation
   */
  async delete(request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) {
    try {
      const currentUserId = request.userId!; // Safe - checked by preHandler

      const { id } = request.params;
      // Parse conversation and user IDs from the participant ID or body
      // For simplicity, assuming format: conversationId/userId
      const [conversationId, userId] = id.split('/');

      await conversationService.removeParticipant(conversationId, currentUserId, userId);

      return reply.noContent();
    } catch (error) {
      request.log.error(error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to remove participant';
      return reply.badRequest(errorMessage);
    }
  }
}

export const conversationParticipantController = new ConversationParticipantController();
