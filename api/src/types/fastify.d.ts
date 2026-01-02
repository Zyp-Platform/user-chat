/**
 * Fastify Type Augmentations
 * Extends Fastify types with custom properties
 *
 * Includes type declarations from @zyp/fastify-plugins (appAuth, responseHelpers)
 */

import '@fastify/jwt';

declare module 'fastify' {
  interface FastifyRequest {
    /**
     * User ID extracted from x-user-id header by appAuth plugin
     */
    userId?: string;

    user?: {
      sub: string;
      role?: 'user' | 'admin';
    };
  }

  interface FastifyInstance {
    /**
     * Require authentication preHandler
     * From @zyp/fastify-plugins/appAuth
     */
    requireAuth: () => (
      request: FastifyRequest,
      reply: FastifyReply
    ) => Promise<void>;

    /**
     * Require specific role(s) preHandler
     * From @zyp/fastify-plugins/appAuth
     */
    requireRole: (
      ...roles: string[]
    ) => (request: FastifyRequest, reply: FastifyReply) => Promise<void>;
  }

  interface FastifyReply {
    /**
     * Response helper methods from @zyp/fastify-plugins/responseHelpers
     */
    success(data: unknown, statusCode?: number): FastifyReply;
    error(code: string, message: string, statusCode?: number, details?: unknown): FastifyReply;
    badRequest(message?: string, details?: unknown): FastifyReply;
    unauthorized(message?: string): FastifyReply;
    forbidden(message?: string): FastifyReply;
    notFound(message?: string): FastifyReply;
    conflict(message?: string): FastifyReply;
    validationError(message?: string, details?: unknown): FastifyReply;
    internalError(message?: string): FastifyReply;
    created(data: unknown): FastifyReply;
    noContent(): FastifyReply;
  }
}

declare module '@fastify/jwt' {
  interface FastifyJWT {
    payload: {
      sub: string;
      role?: 'user' | 'admin';
    };
    user: {
      sub: string;
      role?: 'user' | 'admin';
    };
  }
}
