/**
 * MessageReaction Controller
 * Adapted for user-chat microservice with Fastify
 */

import type { FastifyRequest, FastifyReply } from 'fastify';
import { messageService } from '../services/index.js';

export class MessageReactionController {
  /**
   * Add reaction to message
   */
  async create(
    request: FastifyRequest<{ Body: { messageId: string; emoji: string } }>,
    reply: FastifyReply
  ) {
    try {
      const userId = request.userId!; // Safe - checked by preHandler

      const token = request.headers.authorization?.replace('Bearer ', '') || '';
      const { messageId, emoji } = request.body;

      const reaction = await messageService.addReaction(messageId, userId, emoji, token);

      return reply.created(reaction);
    } catch (error) {
      request.log.error(error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to add reaction';

      // Return 409 for duplicate reaction
      if (errorMessage.includes('already reacted')) {
        return reply.conflict(errorMessage);
      }

      // Return 404 for non-existent message
      if (errorMessage.includes('Message not found')) {
        return reply.notFound(errorMessage);
      }

      return reply.badRequest(errorMessage);
    }
  }

  /**
   * Remove reaction by ID
   */
  async deleteById(request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) {
    try {
      const userId = request.userId!; // Safe - checked by preHandler
      const { id } = request.params;

      // First, fetch the reaction to verify ownership
      const reaction = await messageService.getReactionById(id);
      if (!reaction) {
        return reply.notFound('Reaction not found');
      }

      if (reaction.userId !== userId) {
        return reply.forbidden('You can only remove your own reactions');
      }

      await messageService.deleteReactionById(id);

      return reply.success({ message: 'Reaction removed successfully' });
    } catch (error) {
      request.log.error(error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to remove reaction';

      // Return 404 for non-existent reaction
      if (errorMessage.includes('not found')) {
        return reply.notFound(errorMessage);
      }

      return reply.badRequest(errorMessage);
    }
  }

  /**
   * Remove reaction by query parameters (messageId and emoji)
   */
  async deleteByQuery(
    request: FastifyRequest<{ Querystring: { messageId: string; emoji: string } }>,
    reply: FastifyReply
  ) {
    try {
      const userId = request.userId!; // Safe - checked by preHandler

      const { messageId, emoji } = request.query;
      await messageService.removeReaction(messageId, userId, emoji);

      return reply.success({ message: 'Reaction removed successfully' });
    } catch (error) {
      request.log.error(error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to remove reaction';

      // Return 404 for non-existent reaction
      if (errorMessage.includes('Reaction not found')) {
        return reply.notFound(errorMessage);
      }

      // Return 403 for attempting to delete others' reactions
      if (errorMessage.includes('only remove your own')) {
        return reply.forbidden(errorMessage);
      }

      return reply.badRequest(errorMessage);
    }
  }

  /**
   * Remove reaction by messageId and emoji (path parameters)
   */
  async deleteByMessageAndEmoji(
    request: FastifyRequest<{ Params: { messageId: string; emoji: string } }>,
    reply: FastifyReply
  ) {
    try {
      const userId = request.userId!; // Safe - checked by preHandler

      const { messageId, emoji } = request.params;
      await messageService.removeReaction(messageId, userId, emoji);

      return reply.success({ message: 'Reaction removed successfully' });
    } catch (error) {
      request.log.error(error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to remove reaction';

      // Return 404 for non-existent reaction
      if (errorMessage.includes('Reaction not found')) {
        return reply.notFound(errorMessage);
      }

      // Return 403 for attempting to delete others' reactions
      if (errorMessage.includes('only remove your own')) {
        return reply.forbidden(errorMessage);
      }

      return reply.badRequest(errorMessage);
    }
  }

  /**
   * Toggle reaction (add/remove)
   */
  async toggle(
    request: FastifyRequest<{ Body: { messageId: string; emoji: string } }>,
    reply: FastifyReply
  ) {
    try {
      const userId = request.userId!; // Safe - checked by preHandler

      const token = request.headers.authorization?.replace('Bearer ', '') || '';
      const { messageId, emoji } = request.body;

      const result = await messageService.toggleReaction(messageId, userId, emoji, token);

      return reply.success(result);
    } catch (error) {
      request.log.error(error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to toggle reaction';
      return reply.badRequest(errorMessage);
    }
  }

  /**
   * Get reactions for a message
   */
  async list(request: FastifyRequest<{ Querystring: { messageId: string } }>, reply: FastifyReply) {
    try {
      const { messageId } = request.query;
      const reactions = await messageService.getMessageReactions(messageId);
      const grouped = await messageService.getGroupedReactions(messageId);

      // Return both individual reactions and grouped summary
      return reply.status(200).send({
        success: true,
        data: reactions,
        summary: grouped,
      });
    } catch (error) {
      request.log.error(error);
      return reply.internalError('Failed to fetch reactions');
    }
  }
}

export const messageReactionController = new MessageReactionController();
