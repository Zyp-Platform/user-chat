/**
 * Admin Routes (Fastify)
 * Handles admin-specific operations and analytics
 */

import type { FastifyInstance, FastifyPluginAsync } from 'fastify';
import { adminController } from '../controllers/admin.controller.js';

const adminRoutes: FastifyPluginAsync = async (fastify: FastifyInstance) => {
  // Get admin dashboard stats
  fastify.get(
    '/dashboard',
    {
      preHandler: [fastify.requireRole('admin')],
      schema: {
        tags: ['admin'],
        summary: 'Get dashboard statistics',
        description: 'Retrieve admin dashboard with conversation, message, and user stats',
      },
    },
    adminController.getDashboard.bind(adminController)
  );

  // List all users
  fastify.get(
    '/users',
    {
      preHandler: [fastify.requireRole('admin')],
      schema: {
        tags: ['admin'],
        summary: 'List all users',
        description: 'Get all unique users with conversation and message counts',
      },
    },
    adminController.listUsers.bind(adminController)
  );

  // Get user activity
  fastify.get<{ Params: { id: string } }>(
    '/users/:id',
    {
      preHandler: [fastify.requireRole('admin')],
      schema: {
        tags: ['admin'],
        summary: 'Get user activity',
        description: 'Retrieve detailed activity for a specific user',
        params: {
          type: 'object',
          properties: {
            id: { type: 'string', description: 'User ID' },
          },
          required: ['id'],
        },
      },
    },
    async (request, reply) => {
      return adminController.getUserActivity(request, reply);
    }
  );

  // List reports (stub)
  fastify.get(
    '/reports',
    {
      preHandler: [fastify.requireRole('admin')],
      schema: {
        tags: ['admin'],
        summary: 'List flagged content',
        description: 'Get all reported/flagged content (stub for future implementation)',
      },
    },
    adminController.listReports.bind(adminController)
  );

  // Resolve report (stub)
  fastify.post<{ Params: { id: string } }>(
    '/reports/:id/resolve',
    {
      preHandler: [fastify.requireRole('admin')],
      schema: {
        tags: ['admin'],
        summary: 'Resolve report',
        description: 'Mark a report as resolved (stub for future implementation)',
        params: {
          type: 'object',
          properties: {
            id: { type: 'string', description: 'Report ID' },
          },
          required: ['id'],
        },
      },
    },
    async (request, reply) => {
      return adminController.resolveReport(request, reply);
    }
  );

  // Create announcement
  fastify.post<{ Body: { title: string; message: string } }>(
    '/announcements',
    {
      preHandler: [fastify.requireRole('admin')],
      schema: {
        tags: ['admin'],
        summary: 'Create system announcement',
        description: 'Create a system-wide announcement',
        body: {
          type: 'object',
          properties: {
            title: { type: 'string' },
            message: { type: 'string' },
          },
          required: ['title', 'message'],
        },
      },
    },
    async (request, reply) => {
      return adminController.createAnnouncement(request, reply);
    }
  );

  // List announcements
  fastify.get(
    '/announcements',
    {
      preHandler: [fastify.requireRole('admin')],
      schema: {
        tags: ['admin'],
        summary: 'List announcements',
        description: 'Get all system announcements',
      },
    },
    adminController.listAnnouncements.bind(adminController)
  );
};

export default adminRoutes;
