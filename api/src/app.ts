/**
 * Fastify Application Factory
 * Creates and configures the Fastify instance with all plugins and routes
 */

import 'dotenv/config';
import type { FastifyInstance } from 'fastify';
import Fastify from 'fastify';

// Plugins
import corsPlugin from './plugins/cors.js';
import swaggerPlugin from './plugins/swagger.js';
import { appAuth, responseHelpers, errorHandler } from '@zyp/fastify-plugins';


/**
 * Create and configure Fastify application
 */
export async function createApp(): Promise<FastifyInstance> {
  const app = Fastify({
    logger: {
      level: process.env.LOG_LEVEL || 'info',
      transport: process.env.NODE_ENV === 'development' ? { target: 'pino-pretty' } : undefined,
    },
    requestIdHeader: 'x-request-id',
    requestIdLogLabel: 'requestId',
  });

  // Add request ID to response headers
  app.addHook('onSend', async (request, reply) => {
    reply.header('x-request-id', request.id);
  });

  // Register plugins
  await app.register(corsPlugin);
  await app.register(swaggerPlugin);
  await app.register(responseHelpers); // Response helpers (MUST be before errorHandler)
  await app.register(errorHandler);    // Global error handler (MUST be after responseHelpers)
  await app.register(appAuth);         // Auth via x-user-id header

  // Database health check
  const { checkDatabaseHealth } = await import('./database/index.js');

  // Basic health check routes
  app.get('/health', async () => ({ status: 'ok' }));
  app.get('/health/db', async () => {
    const dbHealthy = await checkDatabaseHealth();
    return { status: dbHealthy ? 'ok' : 'unhealthy', database: dbHealthy };
  });

  // Register API routes (nginx strips /api/chat prefix, so routes start from root)
  await app.register(import('./routes/conversations.js'), { prefix: '/api/conversations' });
  await app.register(import('./routes/messages.js'), { prefix: '/api/messages' });
  await app.register(import('./routes/message-reactions.js'), { prefix: '/api/reactions' });
  await app.register(import('./routes/search.js'), { prefix: '/api/search' });
  await app.register(import('./routes/admin.js'), { prefix: '/api/admin' });
  await app.register(import('./routes/user-blocks.js'), { prefix: '/user-blocks' });

  app.log.info('User Chat API configured');

  return app;
}
