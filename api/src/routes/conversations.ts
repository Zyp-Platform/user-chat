/**
 * Conversation Routes (Fastify)
 * Adapted for user-chat microservice
 */

import type { FastifyInstance, FastifyPluginAsync } from 'fastify';
import { conversationController } from '../controllers/index.js';
import type { CreateConversationWithParticipantsInput } from '../services/conversation.service.js';

const conversationRoutes: FastifyPluginAsync = async (fastify: FastifyInstance) => {
  // List user's conversations
  fastify.get(
    '/',
    {
      preHandler: fastify.requireRole('user', 'admin'),
      schema: {
        tags: ['conversations'],
        summary: 'List user conversations',
        description: 'Retrieve conversations for authenticated user',
      },
    },
    conversationController.list.bind(conversationController)
  );

  // Get conversation requests
  fastify.get(
    '/requests',
    {
      preHandler: fastify.requireRole('user', 'admin'),
      schema: {
        tags: ['conversations'],
        summary: 'Get pending conversation requests',
        description: 'Retrieve pending message requests',
      },
    },
    conversationController.getRequests.bind(conversationController)
  );

  // Get conversation by ID
  fastify.get<{ Params: { id: string } }>(
    '/:id',
    {
      preHandler: fastify.requireRole('user', 'admin'),
      schema: {
        tags: ['conversations'],
        summary: 'Get conversation details',
        description: 'Retrieve full conversation with participants',
        params: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
          },
          required: ['id'],
        },
      },
    },
    async (request, reply) => {
      return conversationController.getById(request, reply);
    }
  );

  // Create conversation
  fastify.post<{
    Body: CreateConversationWithParticipantsInput;
  }>(
    '/',
    {
      preHandler: fastify.requireRole('user', 'admin'),
      schema: {
        tags: ['conversations'],
        summary: 'Create conversation',
        description: 'Create a new direct or group conversation',
        body: {
          type: 'object',
          properties: {
            type: { type: 'string', enum: ['direct', 'group'] },
            participantIds: { type: 'array', items: { type: 'string' } },
            title: { type: 'string' },
            name: { type: 'string' },
            avatarUrl: { type: 'string' },
          },
          required: ['type', 'participantIds'],
        },
      },
    },
    async (request, reply) => {
      // Controller handles extracting user ID and adding createdBy
      return conversationController.create(request, reply);
    }
  );

  // Update conversation
  fastify.put<{
    Params: { id: string };
    Body: {
      title?: string;
      name?: string;
      avatarUrl?: string;
    };
  }>(
    '/:id',
    {
      preHandler: fastify.requireRole('user', 'admin'),
      schema: {
        tags: ['conversations'],
        summary: 'Update conversation',
        description: 'Update conversation details (admin only for groups)',
        params: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
          },
          required: ['id'],
        },
        body: {
          type: 'object',
          properties: {
            title: { type: 'string' },
            name: { type: 'string' },
            avatarUrl: { type: 'string' },
          },
        },
      },
    },
    async (request, reply) => {
      return conversationController.update(request, reply);
    }
  );

  // Pin conversation
  fastify.post<{ Params: { id: string } }>(
    '/:id/pin',
    {
      preHandler: fastify.requireRole('user', 'admin'),
      schema: {
        tags: ['conversations'],
        summary: 'Pin conversation',
        description: 'Pin conversation for current user',
        params: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
          },
          required: ['id'],
        },
      },
    },
    async (request, reply) => {
      return conversationController.pin(request, reply);
    }
  );

  // Archive conversation
  fastify.post<{ Params: { id: string } }>(
    '/:id/archive',
    {
      preHandler: fastify.requireRole('user', 'admin'),
      schema: {
        tags: ['conversations'],
        summary: 'Archive conversation',
        description: 'Archive conversation for current user',
        params: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
          },
          required: ['id'],
        },
      },
    },
    async (request, reply) => {
      return conversationController.archive(request, reply);
    }
  );

  // Mute conversation
  fastify.post<{
    Params: { id: string };
    Body: { mutedUntil?: string };
  }>(
    '/:id/mute',
    {
      preHandler: fastify.requireRole('user', 'admin'),
      schema: {
        tags: ['conversations'],
        summary: 'Mute conversation',
        description: 'Mute conversation for current user',
        params: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
          },
          required: ['id'],
        },
        body: {
          type: 'object',
          properties: {
            mutedUntil: { type: 'string', format: 'date-time' },
          },
        },
      },
    },
    async (request, reply) => {
      return conversationController.mute(request, reply);
    }
  );

  // Delete conversation
  fastify.delete<{ Params: { id: string } }>(
    '/:id',
    {
      preHandler: fastify.requireRole('user', 'admin'),
      schema: {
        tags: ['conversations'],
        summary: 'Delete conversation',
        description: 'Delete a conversation (soft delete)',
        params: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
          },
          required: ['id'],
        },
      },
    },
    async (request, reply) => {
      return conversationController.delete(request, reply);
    }
  );

  // Accept conversation request
  fastify.post<{ Params: { id: string } }>(
    '/:id/accept',
    {
      preHandler: fastify.requireRole('user', 'admin'),
      schema: {
        tags: ['conversations'],
        summary: 'Accept conversation request',
        description: 'Accept pending message request',
        params: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
          },
          required: ['id'],
        },
      },
    },
    async (request, reply) => {
      return conversationController.acceptRequest(request, reply);
    }
  );

  // Decline conversation request
  fastify.post<{ Params: { id: string } }>(
    '/:id/decline',
    {
      preHandler: fastify.requireRole('user', 'admin'),
      schema: {
        tags: ['conversations'],
        summary: 'Decline conversation request',
        description: 'Decline pending message request',
        params: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
          },
          required: ['id'],
        },
      },
    },
    async (request, reply) => {
      return conversationController.declineRequest(request, reply);
    }
  );
};

export default conversationRoutes;
