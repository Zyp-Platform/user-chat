/**
 * User Blocks Routes (Fastify)
 * Proxy routes to user-core for block management
 */

import type { FastifyInstance, FastifyPluginAsync } from 'fastify';

const USER_CORE_URL = process.env.USER_CORE_API_URL || 'http://localhost:3001';

const userBlockRoutes: FastifyPluginAsync = async (fastify: FastifyInstance) => {
  // List blocked users (with optional query params)
  fastify.get<{
    Querystring: {
      blockerId?: string;
      blockedId?: string;
    };
  }>(
    '/',
    {
      preHandler: [fastify.requireRole('user', 'admin')],
      schema: {
        tags: ['user-blocks'],
        summary: 'List blocked users',
        description: 'Retrieve list of blocked users (proxied to user-core)',
        querystring: {
          type: 'object',
          properties: {
            blockerId: { type: 'string', format: 'uuid' },
            blockedId: { type: 'string', format: 'uuid' },
          },
        },
      },
    },
    async (request, reply) => {
      try {
        const token = request.headers.authorization;
        if (!token) {
          return reply.code(401).send({
            success: false,
            error: 'Missing authorization token',
          });
        }

        // Build query string
        const queryParams = new URLSearchParams(request.query as Record<string, string>);
        const queryString = queryParams.toString();
        const url = `${USER_CORE_URL}/api/user-blocks${queryString ? `?${queryString}` : ''}`;

        // Proxy request to user-core
        const response = await fetch(url, {
          method: 'GET',
          headers: {
            Authorization: token,
            'Content-Type': 'application/json',
          },
        });

        const data = await response.json();

        return reply.code(response.status).send(data);
      } catch (error) {
        fastify.log.error({ err: error }, 'Error proxying user-blocks list');
        return reply.code(500).send({
          success: false,
          error: error instanceof Error ? error.message : 'Failed to fetch user blocks',
        });
      }
    }
  );

  // Create a block
  fastify.post<{
    Body: {
      blockedId: string;
    };
  }>(
    '/',
    {
      preHandler: [fastify.requireRole('user', 'admin')],
      schema: {
        tags: ['user-blocks'],
        summary: 'Block a user',
        description: 'Create a new user block (proxied to user-core)',
        body: {
          type: 'object',
          required: ['blockedId'],
          properties: {
            blockedId: { type: 'string', format: 'uuid' },
          },
        },
      },
    },
    async (request, reply) => {
      try {
        const token = request.headers.authorization;
        if (!token) {
          return reply.code(401).send({
            success: false,
            error: 'Missing authorization token',
          });
        }

        // Proxy request to user-core
        const response = await fetch(`${USER_CORE_URL}/api/user-blocks`, {
          method: 'POST',
          headers: {
            Authorization: token,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(request.body),
        });

        const data = await response.json();

        return reply.code(response.status).send(data);
      } catch (error) {
        fastify.log.error({ err: error }, 'Error proxying user-blocks create');
        return reply.code(500).send({
          success: false,
          error: error instanceof Error ? error.message : 'Failed to create user block',
        });
      }
    }
  );

  // Delete a block
  fastify.delete<{
    Params: {
      id: string;
    };
  }>(
    '/:id',
    {
      preHandler: [fastify.requireRole('user', 'admin')],
      schema: {
        tags: ['user-blocks'],
        summary: 'Unblock a user',
        description: 'Delete a user block (proxied to user-core)',
        params: {
          type: 'object',
          required: ['id'],
          properties: {
            id: { type: 'string', format: 'uuid' },
          },
        },
      },
    },
    async (request, reply) => {
      try {
        const token = request.headers.authorization;
        if (!token) {
          return reply.code(401).send({
            success: false,
            error: 'Missing authorization token',
          });
        }

        const { id } = request.params;

        // Proxy request to user-core
        const response = await fetch(`${USER_CORE_URL}/api/user-blocks/${id}`, {
          method: 'DELETE',
          headers: {
            Authorization: token,
            'Content-Type': 'application/json',
          },
        });

        const data = await response.json();

        return reply.code(response.status).send(data);
      } catch (error) {
        fastify.log.error({ err: error }, 'Error proxying user-blocks delete');
        return reply.code(500).send({
          success: false,
          error: error instanceof Error ? error.message : 'Failed to delete user block',
        });
      }
    }
  );
};

export default userBlockRoutes;
