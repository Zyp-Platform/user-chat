/**
 * Search Controller
 * Handles people and conversation search functionality
 */

import type { FastifyRequest, FastifyReply } from 'fastify';
import { fetch } from 'undici';
import { conversationRepository } from '../repositories/conversation.repository.js';

const USER_CORE_URL = process.env.USER_CORE_API_URL || 'http://localhost:3001';

export class SearchController {
  /**
   * Search people via user-core API proxy
   */
  async searchPeople(request: FastifyRequest<{ Querystring: { q: string } }>, reply: FastifyReply) {
    try {
      const { q } = request.query;

      if (!q || q.trim().length === 0) {
        return reply.badRequest('Query parameter "q" is required');
      }

      const token = request.headers.authorization?.replace('Bearer ', '') || '';

      // Proxy to user-core search endpoint
      const res = await fetch(`${USER_CORE_URL}/api/users?search=${encodeURIComponent(q)}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) {
        request.log.error({ status: res.status }, 'User-core search failed');
        return reply.error('SEARCH_FAILED', 'Search failed', res.status);
      }

      const users = await res.json();
      return reply.success(users);
    } catch (error) {
      request.log.error(error);
      return reply.internalError('Failed to search people');
    }
  }

  /**
   * Search conversations by title or participant name
   */
  async searchConversations(
    request: FastifyRequest<{ Querystring: { q: string } }>,
    reply: FastifyReply
  ) {
    try {
      const userId = request.userId!; // Safe - checked by preHandler

      const { q } = request.query;

      if (!q || q.trim().length === 0) {
        return reply.badRequest('Query parameter "q" is required');
      }

      // Get user's conversations and filter by search query
      const conversations = await conversationRepository.findByUserId(userId);

      const searchLower = q.toLowerCase();
      const filtered = conversations.filter((conv) => {
        // Search in conversation title
        if (conv.title?.toLowerCase().includes(searchLower)) {
          return true;
        }

        // Search in conversation name
        if (conv.name?.toLowerCase().includes(searchLower)) {
          return true;
        }

        // Search in participant names
        // Note: participants are included via Prisma relation if configured
        const participants =
          'participants' in conv ? (conv.participants as Array<{ userName?: string | null }>) : [];
        const hasMatchingParticipant = participants.some((p) =>
          p.userName?.toLowerCase().includes(searchLower)
        );

        return hasMatchingParticipant;
      });

      return reply.success(filtered);
    } catch (error) {
      request.log.error(error);
      return reply.internalError('Failed to search conversations');
    }
  }
}

export const searchController = new SearchController();
