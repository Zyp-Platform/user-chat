/**
 * Search Routes (Fastify)
 * Handles people and conversation search
 */

import type { FastifyInstance, FastifyPluginAsync } from 'fastify';
import { searchController } from '../controllers/search.controller.js';

const searchRoutes: FastifyPluginAsync = async (fastify: FastifyInstance) => {
  // Search people (proxy to user-core)
  fastify.get<{ Querystring: { q: string } }>(
    '/people',
    {
      preHandler: [fastify.requireRole('user', 'admin')],
      schema: {
        tags: ['search'],
        summary: 'Search people',
        description: 'Search for users via user-core API proxy',
        querystring: {
          type: 'object',
          properties: {
            q: { type: 'string', description: 'Search query' },
          },
          required: ['q'],
        },
      },
    },
    async (request, reply) => {
      return searchController.searchPeople(request, reply);
    }
  );

  // Search conversations
  fastify.get<{ Querystring: { q: string } }>(
    '/conversations',
    {
      preHandler: [fastify.requireRole('user', 'admin')],
      schema: {
        tags: ['search'],
        summary: 'Search conversations',
        description: 'Search user conversations by title or participant name',
        querystring: {
          type: 'object',
          properties: {
            q: { type: 'string', description: 'Search query' },
          },
          required: ['q'],
        },
      },
    },
    async (request, reply) => {
      return searchController.searchConversations(request, reply);
    }
  );
};

export default searchRoutes;
