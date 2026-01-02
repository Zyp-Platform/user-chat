/**
 * Message Reaction Routes (Fastify)
 * Adapted for user-chat microservice
 */

import type { FastifyInstance, FastifyPluginAsync } from 'fastify';
import { messageReactionController } from '../controllers/index.js';

const messageReactionRoutes: FastifyPluginAsync = async (fastify: FastifyInstance) => {
  // List reactions for a message
  fastify.get<{ Querystring: { messageId: string } }>(
    '/',
    {
      preHandler: fastify.requireRole('user', 'admin'),
      schema: {
        tags: ['reactions'],
        summary: 'List message reactions',
        description: 'Retrieve all reactions for a message',
        querystring: {
          type: 'object',
          properties: {
            messageId: { type: 'string', format: 'uuid' },
          },
          required: ['messageId'],
        },
      },
    },
    async (request, reply) => {
      return messageReactionController.list(request, reply);
    }
  );

  // Add reaction
  fastify.post<{ Body: { messageId: string; emoji: string } }>(
    '/',
    {
      preHandler: fastify.requireRole('user', 'admin'),
      schema: {
        tags: ['reactions'],
        summary: 'Add reaction',
        description: 'Add an emoji reaction to a message',
        body: {
          type: 'object',
          properties: {
            messageId: { type: 'string', format: 'uuid' },
            emoji: { type: 'string' },
          },
          required: ['messageId', 'emoji'],
        },
      },
    },
    async (request, reply) => {
      return messageReactionController.create(request, reply);
    }
  );

  // Toggle reaction
  fastify.post<{ Body: { messageId: string; emoji: string } }>(
    '/toggle',
    {
      preHandler: fastify.requireRole('user', 'admin'),
      schema: {
        tags: ['reactions'],
        summary: 'Toggle reaction',
        description: 'Add or remove an emoji reaction',
        body: {
          type: 'object',
          properties: {
            messageId: { type: 'string', format: 'uuid' },
            emoji: { type: 'string' },
          },
          required: ['messageId', 'emoji'],
        },
      },
    },
    async (request, reply) => {
      return messageReactionController.toggle(request, reply);
    }
  );

  // Remove reaction by query parameters (messageId and emoji)
  fastify.delete<{ Querystring: { messageId: string; emoji: string } }>(
    '/',
    {
      preHandler: fastify.requireRole('user', 'admin'),
      schema: {
        tags: ['reactions'],
        summary: 'Remove reaction by messageId and emoji',
        description: 'Remove an emoji reaction from a message using query parameters',
        querystring: {
          type: 'object',
          properties: {
            messageId: { type: 'string', format: 'uuid' },
            emoji: { type: 'string' },
          },
          required: ['messageId', 'emoji'],
        },
      },
    },
    async (request, reply) => {
      return messageReactionController.deleteByQuery(request, reply);
    }
  );

  // Remove reaction by ID
  fastify.delete<{ Params: { id: string } }>(
    '/:id',
    {
      preHandler: fastify.requireRole('user', 'admin'),
      schema: {
        tags: ['reactions'],
        summary: 'Remove reaction by ID',
        description: 'Remove a reaction by its unique ID',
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
      return messageReactionController.deleteById(request, reply);
    }
  );

  // Remove reaction by messageId and emoji
  fastify.delete<{ Params: { messageId: string; emoji: string } }>(
    '/:messageId/:emoji',
    {
      preHandler: fastify.requireRole('user', 'admin'),
      schema: {
        tags: ['reactions'],
        summary: 'Remove reaction by messageId and emoji',
        description: 'Remove an emoji reaction from a message',
        params: {
          type: 'object',
          properties: {
            messageId: { type: 'string', format: 'uuid' },
            emoji: { type: 'string' },
          },
          required: ['messageId', 'emoji'],
        },
      },
    },
    async (request, reply) => {
      return messageReactionController.deleteByMessageAndEmoji(request, reply);
    }
  );
};

export default messageReactionRoutes;
