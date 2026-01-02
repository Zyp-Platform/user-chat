/**
 * Message Routes (Fastify)
 * Adapted for user-chat microservice
 */

import type { FastifyInstance, FastifyPluginAsync } from 'fastify';
import { messageController } from '../controllers/index.js';

const messageRoutes: FastifyPluginAsync = async (fastify: FastifyInstance) => {
  // List messages in a conversation
  fastify.get<{
    Querystring: {
      conversationId: string;
      limit?: string;
      before?: string;
    };
  }>(
    '/',
    {
      preHandler: fastify.requireRole('user', 'admin'),
      schema: {
        tags: ['messages'],
        summary: 'List messages',
        description: 'Retrieve messages for a conversation',
        querystring: {
          type: 'object',
          properties: {
            conversationId: { type: 'string', format: 'uuid' },
            limit: { type: 'string' },
            before: { type: 'string', format: 'uuid' },
          },
          required: ['conversationId'],
        },
      },
    },
    async (request, reply) => {
      return messageController.list(request, reply);
    }
  );

  // Get message by ID
  fastify.get<{ Params: { id: string } }>(
    '/:id',
    {
      preHandler: fastify.requireRole('user', 'admin'),
      schema: {
        tags: ['messages'],
        summary: 'Get message details',
        description: 'Retrieve a single message',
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
      return messageController.getById(request, reply);
    }
  );

  // Send message
  fastify.post<{
    Body: {
      conversationId: string;
      content: Record<string, unknown>;
      contentType?: 'text' | 'image' | 'video' | 'link';
      replyToId?: string;
    };
  }>(
    '/',
    {
      preHandler: fastify.requireRole('user', 'admin'),
      schema: {
        tags: ['messages'],
        summary: 'Send message',
        description: 'Send a new message in a conversation',
        body: {
          type: 'object',
          properties: {
            conversationId: { type: 'string', format: 'uuid' },
            content: { type: 'object' },
            contentType: { type: 'string', enum: ['text', 'image', 'video', 'link'] },
            replyToId: { type: 'string', format: 'uuid' },
          },
          required: ['conversationId', 'content'],
        },
      },
    },
    async (request, reply) => {
      return messageController.create(request, reply);
    }
  );

  // Update message
  fastify.put<{
    Params: { id: string };
    Body: { content: Record<string, unknown> };
  }>(
    '/:id',
    {
      preHandler: fastify.requireRole('user', 'admin'),
      schema: {
        tags: ['messages'],
        summary: 'Update message',
        description: 'Edit a message (sender only)',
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
            content: { type: 'object' },
          },
          required: ['content'],
        },
      },
    },
    async (request, reply) => {
      return messageController.update(request, reply);
    }
  );

  // Delete message
  fastify.delete<{ Params: { id: string } }>(
    '/:id',
    {
      preHandler: fastify.requireRole('user', 'admin'),
      schema: {
        tags: ['messages'],
        summary: 'Delete message',
        description: 'Soft delete a message (sender only)',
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
      return messageController.delete(request, reply);
    }
  );

  // Mark message as read
  fastify.post<{ Params: { id: string } }>(
    '/:id/read',
    {
      preHandler: fastify.requireRole('user', 'admin'),
      schema: {
        tags: ['messages'],
        summary: 'Mark message as read',
        description: 'Update message status to read',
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
      return messageController.markAsRead(request, reply);
    }
  );

  // Mark conversation as read
  fastify.post<{ Body: { conversationId: string } }>(
    '/read',
    {
      preHandler: fastify.requireRole('user', 'admin'),
      schema: {
        tags: ['messages'],
        summary: 'Mark conversation as read',
        description: 'Mark all messages in a conversation as read',
        body: {
          type: 'object',
          properties: {
            conversationId: { type: 'string', format: 'uuid' },
          },
          required: ['conversationId'],
        },
      },
    },
    async (request, reply) => {
      return messageController.markConversationAsRead(request, reply);
    }
  );
};

export default messageRoutes;
