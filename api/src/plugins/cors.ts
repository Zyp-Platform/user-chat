/**
 * CORS Plugin for Fastify
 * Configures Cross-Origin Resource Sharing
 */

import type { FastifyInstance, FastifyPluginAsync } from 'fastify';
import fp from 'fastify-plugin';
import cors from '@fastify/cors';

const corsPlugin: FastifyPluginAsync = async (fastify: FastifyInstance) => {
  const isProduction = process.env.NODE_ENV === 'production';
  const corsOrigin = process.env.CORS_ORIGIN;

  // In production, require explicit CORS_ORIGIN configuration
  const origin = isProduction
    ? corsOrigin && corsOrigin !== '*'
      ? corsOrigin.split(',')
      : false
    : corsOrigin || true;

  await fastify.register(cors, {
    origin,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  });

  fastify.log.info({ origin: isProduction ? 'restricted' : 'all' }, 'CORS configured');
};

export default fp(corsPlugin, {
  name: 'cors',
});
