/**
 * Swagger/OpenAPI Plugin for Fastify
 * Configures API documentation
 */

import type { FastifyInstance, FastifyPluginAsync } from 'fastify';
import fp from 'fastify-plugin';
import swagger from '@fastify/swagger';
import swaggerUI from '@fastify/swagger-ui';

const swaggerPlugin: FastifyPluginAsync = async (fastify: FastifyInstance) => {
  // Register Swagger/OpenAPI
  await fastify.register(swagger, {
    openapi: {
      info: {
        title: 'User Chat API',
        description: 'Messaging and conversations API',
        version: '1.0.0',
      },
      servers: [
        {
          url: 'http://localhost:3004',
          description: 'Development server',
        },
      ],
      tags: [
        { name: 'conversations', description: 'Conversation management' },
        { name: 'messages', description: 'Message operations' },
        { name: 'health', description: 'Health check endpoints' },
      ],
      components: {
        securitySchemes: {
          bearerAuth: {
            type: 'http',
            scheme: 'bearer',
            bearerFormat: 'JWT',
          },
        },
      },
    },
  });

  // Register Swagger UI
  await fastify.register(swaggerUI, {
    routePrefix: '/docs',
    uiConfig: {
      docExpansion: 'list',
      deepLinking: true,
    },
    staticCSP: false,
  });

  fastify.log.info('Swagger/OpenAPI configured at /docs');
};

export default fp(swaggerPlugin, {
  name: 'swagger',
});
