/**
 * Conversation Routes Tests
 * Tests for conversation management endpoints
 */

import { describe, it, expect, beforeAll, afterAll, beforeEach, vi } from 'vitest';
import { createApp } from '../app.js';
import type { FastifyInstance } from 'fastify';
import { pool, prisma } from '../database/index.js';
import * as userCoreClient from '../utils/user-core-client.js';

// Mock user-core client functions
vi.spyOn(userCoreClient, 'getUserProfile').mockResolvedValue({
  id: 'test-user-id',
  phoneNumber: '1234567890',
  firstName: 'Test',
  lastName: 'User',
  displayName: 'testuser',
  email: 'test@example.com',
  status: 'active',
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
});

vi.spyOn(userCoreClient, 'checkUserBlock').mockResolvedValue(false);

describe('Conversation Routes - /api/conversations', () => {
  let app: FastifyInstance;
  const testUser1Id = 'test-user-1-' + Date.now();
  const testUser2Id = 'test-user-2-' + Date.now();
  let testConversationId: string;

  beforeAll(async () => {
    app = await createApp();
    await app.ready();
    // Test users are created as string IDs; no database prerequisites needed
    // since user-chat doesn't own user data
  });

  afterAll(async () => {
    // Clean up test data
    await prisma.conversationParticipant.deleteMany({
      where: {
        conversation: {
          createdBy: {
            in: [testUser1Id, testUser2Id],
          },
        },
      },
    });
    await prisma.conversation.deleteMany({
      where: {
        createdBy: {
          in: [testUser1Id, testUser2Id],
        },
      },
    });

    await app.close();
    await pool.end();
  });

  // Note: beforeEach cleanup is handled within each describe block to ensure proper test isolation

  describe('POST /api/conversations', () => {
    it('should create a direct conversation', async () => {
      const conversationData = {
        type: 'direct',
        participantIds: [testUser1Id, testUser2Id],
      };

      const response = await app.inject({
        method: 'POST',
        url: '/api/conversations',
        headers: {
          'x-user-id': testUser1Id,
        },
        payload: conversationData,
      });

      expect(response.statusCode).toBe(201);

      const body = response.json();
      expect(body).toHaveProperty('success', true);
      expect(body).toHaveProperty('data');
      expect(body.data).toHaveProperty('type', 'direct');
      expect(body.data).toHaveProperty('id');

      testConversationId = body.data.id;
    });

    it('should create a group conversation with title', async () => {
      const conversationData = {
        type: 'group',
        participantIds: [testUser1Id, testUser2Id],
        title: 'Test Group',
        name: 'test-group',
      };

      const response = await app.inject({
        method: 'POST',
        url: '/api/conversations',
        headers: {
          'x-user-id': testUser1Id,
        },
        payload: conversationData,
      });

      expect(response.statusCode).toBe(201);

      const body = response.json();
      expect(body.success).toBe(true);
      expect(body.data).toHaveProperty('type', 'group');
      expect(body.data).toHaveProperty('title', 'Test Group');
      expect(body.data).toHaveProperty('name', 'test-group');
    });

    it('should fail without x-user-id header', async () => {
      const conversationData = {
        type: 'direct',
        participantIds: [testUser1Id, testUser2Id],
      };

      const response = await app.inject({
        method: 'POST',
        url: '/api/conversations',
        payload: conversationData,
      });

      expect(response.statusCode).toBe(401);
    });

    it('should fail without required type field', async () => {
      const conversationData = {
        participantIds: [testUser1Id, testUser2Id],
      };

      const response = await app.inject({
        method: 'POST',
        url: '/api/conversations',
        headers: {
          'x-user-id': testUser1Id,
        },
        payload: conversationData,
      });

      expect(response.statusCode).toBe(422);

      const body = response.json();
      expect(body).toHaveProperty('success', false);
      expect(body.error).toHaveProperty('code', 'VALIDATION_ERROR');
    });

    it('should fail without participantIds', async () => {
      const conversationData = {
        type: 'direct',
      };

      const response = await app.inject({
        method: 'POST',
        url: '/api/conversations',
        headers: {
          'x-user-id': testUser1Id,
        },
        payload: conversationData,
      });

      expect(response.statusCode).toBe(422);

      const body = response.json();
      expect(body).toHaveProperty('success', false);
      expect(body.error).toHaveProperty('code', 'VALIDATION_ERROR');
    });

    it('should fail with invalid conversation type', async () => {
      const conversationData = {
        type: 'invalid-type',
        participantIds: [testUser1Id, testUser2Id],
      };

      const response = await app.inject({
        method: 'POST',
        url: '/api/conversations',
        headers: {
          'x-user-id': testUser1Id,
        },
        payload: conversationData,
      });

      expect(response.statusCode).toBe(422);

      const body = response.json();
      expect(body).toHaveProperty('success', false);
      expect(body.error).toHaveProperty('code', 'VALIDATION_ERROR');
    });
  });

  describe('GET /api/conversations', () => {
    beforeEach(async () => {
      // Create test conversations
      const conv1 = await prisma.conversation.create({
        data: {
          type: 'direct',
          createdBy: testUser1Id,
          title: 'Test Conversation 1',
        },
      });

      const conv2 = await prisma.conversation.create({
        data: {
          type: 'group',
          createdBy: testUser1Id,
          title: 'Test Group',
        },
      });

      // Add participants
      await prisma.conversationParticipant.create({
        data: {
          conversationId: conv1.id,
          userId: testUser1Id,
        },
      });

      await prisma.conversationParticipant.create({
        data: {
          conversationId: conv2.id,
          userId: testUser1Id,
        },
      });
    });

    it('should list user conversations', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/api/conversations',
        headers: {
          'x-user-id': testUser1Id,
        },
      });

      expect(response.statusCode).toBe(200);

      const body = response.json();
      expect(body).toHaveProperty('success', true);
      expect(body).toHaveProperty('data');
      expect(Array.isArray(body.data)).toBe(true);
    });

    it('should require authentication', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/api/conversations',
      });

      expect(response.statusCode).toBe(401);
    });

    it('should return empty array for user with no conversations', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/api/conversations',
        headers: {
          'x-user-id': 'user-with-no-convos',
        },
      });

      expect(response.statusCode).toBe(200);

      const body = response.json();
      expect(body.success).toBe(true);
      expect(Array.isArray(body.data)).toBe(true);
    });
  });

  describe('GET /api/conversations/:id', () => {
    beforeEach(async () => {
      // Create a test conversation
      const conversation = await prisma.conversation.create({
        data: {
          type: 'direct',
          createdBy: testUser1Id,
          title: 'Test Conversation',
        },
      });
      testConversationId = conversation.id;

      // Add participant
      await prisma.conversationParticipant.create({
        data: {
          conversationId: testConversationId,
          userId: testUser1Id,
        },
      });
    });

    it('should get conversation by ID', async () => {
      const response = await app.inject({
        method: 'GET',
        url: `/api/conversations/${testConversationId}`,
        headers: {
          'x-user-id': testUser1Id,
        },
      });

      expect(response.statusCode).toBe(200);

      const body = response.json();
      expect(body).toHaveProperty('success', true);
      expect(body).toHaveProperty('data');
      expect(body.data).toHaveProperty('id', testConversationId);
    });

    it('should return 404 for non-existent conversation', async () => {
      const fakeId = '00000000-0000-0000-0000-000000000000';
      const response = await app.inject({
        method: 'GET',
        url: `/api/conversations/${fakeId}`,
        headers: {
          'x-user-id': testUser1Id,
        },
      });

      expect(response.statusCode).toBe(404);

      const body = response.json();
      expect(body).toHaveProperty('success', false);
      expect(body.error).toHaveProperty('code', 'NOT_FOUND');
    });

    it('should fail with invalid UUID format', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/api/conversations/invalid-uuid',
        headers: {
          'x-user-id': testUser1Id,
        },
      });

      expect(response.statusCode).toBe(422);

      const body = response.json();
      expect(body).toHaveProperty('success', false);
      expect(body.error).toHaveProperty('code', 'VALIDATION_ERROR');
    });

    it('should require authentication', async () => {
      const response = await app.inject({
        method: 'GET',
        url: `/api/conversations/${testConversationId}`,
      });

      expect(response.statusCode).toBe(401);
    });
  });

  describe('PUT /api/conversations/:id', () => {
    beforeEach(async () => {
      // Create a test conversation
      const conversation = await prisma.conversation.create({
        data: {
          type: 'group',
          createdBy: testUser1Id,
          title: 'Original Title',
        },
      });
      testConversationId = conversation.id;

      // Add participant as admin (creator should have admin role)
      await prisma.conversationParticipant.create({
        data: {
          conversationId: testConversationId,
          userId: testUser1Id,
          role: 'admin',
        },
      });
    });

    it('should update conversation title', async () => {
      const updateData = {
        title: 'Updated Title',
      };

      const response = await app.inject({
        method: 'PUT',
        url: `/api/conversations/${testConversationId}`,
        headers: {
          'x-user-id': testUser1Id,
        },
        payload: updateData,
      });

      if (response.statusCode !== 200) {
        console.log('Error response:', JSON.stringify(response.json(), null, 2));
      }

      expect(response.statusCode).toBe(200);

      const body = response.json();
      expect(body).toHaveProperty('success', true);
      expect(body.data).toHaveProperty('title', 'Updated Title');
    });

    it('should update conversation name', async () => {
      const updateData = {
        name: 'updated-name',
      };

      const response = await app.inject({
        method: 'PUT',
        url: `/api/conversations/${testConversationId}`,
        headers: {
          'x-user-id': testUser1Id,
        },
        payload: updateData,
      });

      expect(response.statusCode).toBe(200);

      const body = response.json();
      expect(body.success).toBe(true);
      expect(body.data).toHaveProperty('name', 'updated-name');
    });

    it('should return 404 for non-existent conversation', async () => {
      const fakeId = '00000000-0000-0000-0000-000000000000';
      const updateData = { title: 'New Title' };

      const response = await app.inject({
        method: 'PUT',
        url: `/api/conversations/${fakeId}`,
        headers: {
          'x-user-id': testUser1Id,
        },
        payload: updateData,
      });

      expect(response.statusCode).toBe(404);
    });

    it('should require authentication', async () => {
      const updateData = { title: 'New Title' };

      const response = await app.inject({
        method: 'PUT',
        url: `/api/conversations/${testConversationId}`,
        payload: updateData,
      });

      expect(response.statusCode).toBe(401);
    });
  });

  describe('DELETE /api/conversations/:id', () => {
    beforeEach(async () => {
      // Create a test conversation
      const conversation = await prisma.conversation.create({
        data: {
          type: 'direct',
          createdBy: testUser1Id,
          title: 'To Be Deleted',
        },
      });
      testConversationId = conversation.id;

      // Add participant
      await prisma.conversationParticipant.create({
        data: {
          conversationId: testConversationId,
          userId: testUser1Id,
        },
      });
    });

    it('should delete conversation', async () => {
      const response = await app.inject({
        method: 'DELETE',
        url: `/api/conversations/${testConversationId}`,
        headers: {
          'x-user-id': testUser1Id,
        },
      });

      expect(response.statusCode).toBe(200);

      const body = response.json();
      expect(body).toHaveProperty('success', true);
      expect(body.data).toBeDefined();
    });

    it('should return 404 for non-existent conversation', async () => {
      const fakeId = '00000000-0000-0000-0000-000000000000';

      const response = await app.inject({
        method: 'DELETE',
        url: `/api/conversations/${fakeId}`,
        headers: {
          'x-user-id': testUser1Id,
        },
      });

      expect(response.statusCode).toBe(404);
    });

    it('should require authentication', async () => {
      const response = await app.inject({
        method: 'DELETE',
        url: `/api/conversations/${testConversationId}`,
      });

      expect(response.statusCode).toBe(401);
    });
  });

  describe('GET /api/conversations/requests', () => {
    it('should get conversation requests', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/api/conversations/requests',
        headers: {
          'x-user-id': testUser1Id,
        },
      });

      expect(response.statusCode).toBe(200);

      const body = response.json();
      expect(body).toHaveProperty('success', true);
      expect(body).toHaveProperty('data');
      expect(Array.isArray(body.data)).toBe(true);
    });

    it('should require authentication', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/api/conversations/requests',
      });

      expect(response.statusCode).toBe(401);
    });
  });
});
