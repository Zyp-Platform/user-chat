/**
 * Message Reaction Routes Tests
 * Tests for message reaction endpoints
 */

import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import { createApp } from '../app.js';
import type { FastifyInstance } from 'fastify';
import { prisma } from '../database/index.js';

describe('Message Reaction Routes - /api/reactions', () => {
  let app: FastifyInstance;
  const testUser1Id = 'test-user-1-' + Date.now();
  const testUser2Id = 'test-user-2-' + Date.now();
  let testConversationId: string;
  let testMessageId: string;
  let testReactionId: string;

  beforeAll(async () => {
    app = await createApp();
    await app.ready();

    // Create a test conversation with participants and message
    const conversation = await prisma.conversation.create({
      data: {
        type: 'direct',
        createdBy: testUser1Id,
        title: 'Test Conversation',
        participants: {
          create: [
            { userId: testUser1Id },
            { userId: testUser2Id },
          ],
        },
        messages: {
          create: {
            senderId: testUser1Id,
            content: { text: 'Test message' },
            type: 'text',
          },
        },
      },
      include: {
        messages: true,
      },
    });
    testConversationId = conversation.id;
    testMessageId = conversation.messages[0].id;
  });

  afterAll(async () => {
    // Clean up test data - cascade delete handles reactions, messages, and participants
    await prisma.conversation.delete({
      where: { id: testConversationId },
    });
    await app.close();
    await prisma.$disconnect();
  });

  beforeEach(async () => {
    // Clean up test reactions before each test
    await prisma.messageReaction.deleteMany({
      where: { messageId: testMessageId },
    });
  });

  describe('POST /api/reactions', () => {
    it('should add a reaction to a message', async () => {
      const reactionData = {
        messageId: testMessageId,
        emoji: '👍',
      };

      const response = await app.inject({
        method: 'POST',
        url: '/api/reactions',
        headers: {
          'x-user-id': testUser1Id,
        },
        payload: reactionData,
      });

      expect(response.statusCode).toBe(201);

      const body = response.json();
      expect(body).toHaveProperty('success', true);
      expect(body).toHaveProperty('data');
      expect(body.data).toHaveProperty('messageId', testMessageId);
      expect(body.data).toHaveProperty('userId', testUser1Id);
      expect(body.data).toHaveProperty('emoji', '👍');

      testReactionId = body.data.id;
    });

    it('should add different emoji reactions from different users', async () => {
      // User 1 adds thumbs up
      await app.inject({
        method: 'POST',
        url: '/api/reactions',
        headers: {
          'x-user-id': testUser1Id,
        },
        payload: {
          messageId: testMessageId,
          emoji: '👍',
        },
      });

      // User 2 adds heart
      const response = await app.inject({
        method: 'POST',
        url: '/api/reactions',
        headers: {
          'x-user-id': testUser2Id,
        },
        payload: {
          messageId: testMessageId,
          emoji: '❤️',
        },
      });

      expect(response.statusCode).toBe(201);

      const body = response.json();
      expect(body.success).toBe(true);
      expect(body.data.emoji).toBe('❤️');
    });

    it('should fail with duplicate reaction (same user, same emoji, same message)', async () => {
      const reactionData = {
        messageId: testMessageId,
        emoji: '👍',
      };

      // First reaction
      await app.inject({
        method: 'POST',
        url: '/api/reactions',
        headers: {
          'x-user-id': testUser1Id,
        },
        payload: reactionData,
      });

      // Duplicate reaction
      const response = await app.inject({
        method: 'POST',
        url: '/api/reactions',
        headers: {
          'x-user-id': testUser1Id,
        },
        payload: reactionData,
      });

      expect(response.statusCode).toBe(409);

      const body = response.json();
      expect(body).toHaveProperty('success', false);
      expect(body.error).toHaveProperty('code', 'CONFLICT');
    });

    it('should fail without x-user-id header', async () => {
      const reactionData = {
        messageId: testMessageId,
        emoji: '👍',
      };

      const response = await app.inject({
        method: 'POST',
        url: '/api/reactions',
        payload: reactionData,
      });

      expect(response.statusCode).toBe(401);
    });

    it('should fail without required messageId', async () => {
      const reactionData = {
        emoji: '👍',
      };

      const response = await app.inject({
        method: 'POST',
        url: '/api/reactions',
        headers: {
          'x-user-id': testUser1Id,
        },
        payload: reactionData,
      });

      expect(response.statusCode).toBe(422);

      const body = response.json();
      expect(body).toHaveProperty('success', false);
      expect(body.error).toHaveProperty('code', 'VALIDATION_ERROR');
    });

    it('should fail without required emoji', async () => {
      const reactionData = {
        messageId: testMessageId,
      };

      const response = await app.inject({
        method: 'POST',
        url: '/api/reactions',
        headers: {
          'x-user-id': testUser1Id,
        },
        payload: reactionData,
      });

      expect(response.statusCode).toBe(422);

      const body = response.json();
      expect(body).toHaveProperty('success', false);
      expect(body.error).toHaveProperty('code', 'VALIDATION_ERROR');
    });

    it('should fail with invalid message UUID', async () => {
      const reactionData = {
        messageId: 'invalid-uuid',
        emoji: '👍',
      };

      const response = await app.inject({
        method: 'POST',
        url: '/api/reactions',
        headers: {
          'x-user-id': testUser1Id,
        },
        payload: reactionData,
      });

      expect(response.statusCode).toBe(422);

      const body = response.json();
      expect(body).toHaveProperty('success', false);
      expect(body.error).toHaveProperty('code', 'VALIDATION_ERROR');
    });

    it('should fail with non-existent messageId', async () => {
      const fakeMessageId = '00000000-0000-0000-0000-000000000000';
      const reactionData = {
        messageId: fakeMessageId,
        emoji: '👍',
      };

      const response = await app.inject({
        method: 'POST',
        url: '/api/reactions',
        headers: {
          'x-user-id': testUser1Id,
        },
        payload: reactionData,
      });

      expect(response.statusCode).toBe(404);

      const body = response.json();
      expect(body).toHaveProperty('success', false);
      expect(body.error).toHaveProperty('code', 'NOT_FOUND');
    });
  });

  describe('GET /api/reactions', () => {
    beforeEach(async () => {
      // Create test reactions
      await prisma.messageReaction.createMany({
        data: [
          { messageId: testMessageId, userId: testUser1Id, emoji: '👍' },
          { messageId: testMessageId, userId: testUser2Id, emoji: '❤️' },
          { messageId: testMessageId, userId: testUser1Id, emoji: '😂' },
        ],
      });
    });

    it('should list reactions for a message', async () => {
      const response = await app.inject({
        method: 'GET',
        url: `/api/reactions?messageId=${testMessageId}`,
        headers: {
          'x-user-id': testUser1Id,
        },
      });

      expect(response.statusCode).toBe(200);

      const body = response.json();
      expect(body).toHaveProperty('success', true);
      expect(body).toHaveProperty('data');
      expect(Array.isArray(body.data)).toBe(true);
      expect(body.data.length).toBeGreaterThan(0);
    });

    it('should group reactions by emoji with counts', async () => {
      const response = await app.inject({
        method: 'GET',
        url: `/api/reactions?messageId=${testMessageId}`,
        headers: {
          'x-user-id': testUser1Id,
        },
      });

      expect(response.statusCode).toBe(200);

      const body = response.json();
      expect(body.success).toBe(true);
      expect(body).toHaveProperty('summary'); // Grouped by emoji with counts
    });

    it('should fail without messageId parameter', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/api/reactions',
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
        url: `/api/reactions?messageId=${testMessageId}`,
      });

      expect(response.statusCode).toBe(401);
    });

    it('should return empty array for message with no reactions', async () => {
      // Create a message with no reactions
      const message = await prisma.message.create({
        data: {
          conversationId: testConversationId,
          senderId: testUser1Id,
          content: { text: 'No reactions' },
          type: 'text',
        },
      });
      const noReactionMessageId = message.id;

      const response = await app.inject({
        method: 'GET',
        url: `/api/reactions?messageId=${noReactionMessageId}`,
        headers: {
          'x-user-id': testUser1Id,
        },
      });

      expect(response.statusCode).toBe(200);

      const body = response.json();
      expect(body.success).toBe(true);
      expect(Array.isArray(body.data)).toBe(true);
      expect(body.data.length).toBe(0);
    });
  });

  describe('DELETE /api/reactions/:id', () => {
    beforeEach(async () => {
      // Create a test reaction
      const reaction = await prisma.messageReaction.create({
        data: {
          messageId: testMessageId,
          userId: testUser1Id,
          emoji: '👍',
        },
      });
      testReactionId = reaction.id;
    });

    it('should remove a reaction', async () => {
      const response = await app.inject({
        method: 'DELETE',
        url: `/api/reactions/${testReactionId}`,
        headers: {
          'x-user-id': testUser1Id,
        },
      });

      expect(response.statusCode).toBe(200);

      const body = response.json();
      expect(body).toHaveProperty('success', true);
      expect(body.data).toHaveProperty('message');
    });

    it('should return 404 for non-existent reaction', async () => {
      const fakeId = '00000000-0000-0000-0000-000000000000';

      const response = await app.inject({
        method: 'DELETE',
        url: `/api/reactions/${fakeId}`,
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
        method: 'DELETE',
        url: '/api/reactions/invalid-uuid',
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
        method: 'DELETE',
        url: `/api/reactions/${testReactionId}`,
      });

      expect(response.statusCode).toBe(401);
    });

    it('should only allow user to delete their own reaction', async () => {
      const response = await app.inject({
        method: 'DELETE',
        url: `/api/reactions/${testReactionId}`,
        headers: {
          'x-user-id': testUser2Id, // Different user
        },
      });

      expect(response.statusCode).toBe(403);

      const body = response.json();
      expect(body).toHaveProperty('success', false);
      expect(body.error).toHaveProperty('code', 'FORBIDDEN');
    });
  });

  describe('DELETE /api/reactions by messageId and emoji', () => {
    beforeEach(async () => {
      // Create a test reaction
      await prisma.messageReaction.create({
        data: {
          messageId: testMessageId,
          userId: testUser1Id,
          emoji: '👍',
        },
      });
    });

    it('should remove reaction by messageId and emoji', async () => {
      const response = await app.inject({
        method: 'DELETE',
        url: `/api/reactions?messageId=${testMessageId}&emoji=👍`,
        headers: {
          'x-user-id': testUser1Id,
        },
      });

      expect(response.statusCode).toBe(200);

      const body = response.json();
      expect(body).toHaveProperty('success', true);
      expect(body.data).toHaveProperty('message');
    });

    it('should return 404 if reaction does not exist', async () => {
      const response = await app.inject({
        method: 'DELETE',
        url: `/api/reactions?messageId=${testMessageId}&emoji=❌`,
        headers: {
          'x-user-id': testUser1Id,
        },
      });

      expect(response.statusCode).toBe(404);

      const body = response.json();
      expect(body).toHaveProperty('success', false);
      expect(body.error).toHaveProperty('code', 'NOT_FOUND');
    });

    it('should fail without messageId parameter', async () => {
      const response = await app.inject({
        method: 'DELETE',
        url: '/api/reactions?emoji=👍',
        headers: {
          'x-user-id': testUser1Id,
        },
      });

      expect(response.statusCode).toBe(422);

      const body = response.json();
      expect(body).toHaveProperty('success', false);
      expect(body.error).toHaveProperty('code', 'VALIDATION_ERROR');
    });

    it('should fail without emoji parameter', async () => {
      const response = await app.inject({
        method: 'DELETE',
        url: `/api/reactions?messageId=${testMessageId}`,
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
        method: 'DELETE',
        url: `/api/reactions?messageId=${testMessageId}&emoji=👍`,
      });

      expect(response.statusCode).toBe(401);
    });
  });
});
