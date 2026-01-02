/**
 * Message Routes Tests
 * Tests for message management endpoints
 */

import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import { createApp } from '../app.js';
import type { FastifyInstance } from 'fastify';
import { prisma } from '../database/index.js';

describe('Message Routes - /api/messages', () => {
  let app: FastifyInstance;
  const testUser1Id = 'test-user-1-' + Date.now();
  const testUser2Id = 'test-user-2-' + Date.now();
  let testConversationId: string;
  let testMessageId: string;

  beforeAll(async () => {
    app = await createApp();
    await app.ready();

    // Create a test conversation with participants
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
      },
    });
    testConversationId = conversation.id;
  });

  afterAll(async () => {
    // Clean up test data - cascade delete handles messages and participants
    await prisma.conversation.delete({
      where: { id: testConversationId },
    });
    await app.close();
    await prisma.$disconnect();
  });

  beforeEach(async () => {
    // Clean up test messages before each test
    await prisma.message.deleteMany({
      where: { conversationId: testConversationId },
    });
  });

  describe('POST /api/messages', () => {
    it('should send a text message', async () => {
      const messageData = {
        conversationId: testConversationId,
        content: { text: 'Hello, world!' },
        contentType: 'text',
      };

      const response = await app.inject({
        method: 'POST',
        url: '/api/messages',
        headers: {
          'x-user-id': testUser1Id,
        },
        payload: messageData,
      });

      expect(response.statusCode).toBe(201);

      const body = response.json();
      expect(body).toHaveProperty('success', true);
      expect(body).toHaveProperty('data');
      expect(body.data).toHaveProperty('conversationId', testConversationId);
      expect(body.data).toHaveProperty('senderId', testUser1Id);
      expect(body.data).toHaveProperty('content');
      expect(body.data.content).toHaveProperty('text', 'Hello, world!');

      testMessageId = body.data.id;
    });

    it('should send a message with default text contentType', async () => {
      const messageData = {
        conversationId: testConversationId,
        content: { text: 'Default type message' },
      };

      const response = await app.inject({
        method: 'POST',
        url: '/api/messages',
        headers: {
          'x-user-id': testUser1Id,
        },
        payload: messageData,
      });

      expect(response.statusCode).toBe(201);

      const body = response.json();
      expect(body.success).toBe(true);
      expect(body.data).toHaveProperty('contentType');
    });

    it('should send an image message', async () => {
      const messageData = {
        conversationId: testConversationId,
        content: { url: 'https://example.com/image.jpg', alt: 'Test image' },
        contentType: 'image',
      };

      const response = await app.inject({
        method: 'POST',
        url: '/api/messages',
        headers: {
          'x-user-id': testUser1Id,
        },
        payload: messageData,
      });

      expect(response.statusCode).toBe(201);

      const body = response.json();
      expect(body.success).toBe(true);
      expect(body.data).toHaveProperty('contentType', 'image');
    });

    it('should send a reply message', async () => {
      // First, create the original message
      const originalMessage = await prisma.message.create({
        data: {
          conversationId: testConversationId,
          senderId: testUser1Id,
          content: { text: 'Original message' },
          type: 'text',
        },
      });
      const originalMessageId = originalMessage.id;

      const replyData = {
        conversationId: testConversationId,
        content: { text: 'This is a reply' },
        contentType: 'text',
        replyToId: originalMessageId,
      };

      const response = await app.inject({
        method: 'POST',
        url: '/api/messages',
        headers: {
          'x-user-id': testUser2Id,
        },
        payload: replyData,
      });

      expect(response.statusCode).toBe(201);

      const body = response.json();
      expect(body.success).toBe(true);
      expect(body.data).toHaveProperty('replyToId', originalMessageId);
    });

    it('should fail without x-user-id header', async () => {
      const messageData = {
        conversationId: testConversationId,
        content: { text: 'No auth' },
      };

      const response = await app.inject({
        method: 'POST',
        url: '/api/messages',
        payload: messageData,
      });

      expect(response.statusCode).toBe(401);
    });

    it('should fail without required conversationId', async () => {
      const messageData = {
        content: { text: 'No conversation' },
      };

      const response = await app.inject({
        method: 'POST',
        url: '/api/messages',
        headers: {
          'x-user-id': testUser1Id,
        },
        payload: messageData,
      });

      expect(response.statusCode).toBe(422);

      const body = response.json();
      expect(body).toHaveProperty('success', false);
      expect(body.error).toHaveProperty('code', 'VALIDATION_ERROR');
    });

    it('should fail without required content', async () => {
      const messageData = {
        conversationId: testConversationId,
      };

      const response = await app.inject({
        method: 'POST',
        url: '/api/messages',
        headers: {
          'x-user-id': testUser1Id,
        },
        payload: messageData,
      });

      expect(response.statusCode).toBe(422);

      const body = response.json();
      expect(body).toHaveProperty('success', false);
      expect(body.error).toHaveProperty('code', 'VALIDATION_ERROR');
    });

    it('should fail with invalid conversation UUID', async () => {
      const messageData = {
        conversationId: 'invalid-uuid',
        content: { text: 'Message' },
      };

      const response = await app.inject({
        method: 'POST',
        url: '/api/messages',
        headers: {
          'x-user-id': testUser1Id,
        },
        payload: messageData,
      });

      expect(response.statusCode).toBe(422);

      const body = response.json();
      expect(body).toHaveProperty('success', false);
      expect(body.error).toHaveProperty('code', 'VALIDATION_ERROR');
    });

    it('should fail with invalid contentType', async () => {
      const messageData = {
        conversationId: testConversationId,
        content: { text: 'Message' },
        contentType: 'invalid-type',
      };

      const response = await app.inject({
        method: 'POST',
        url: '/api/messages',
        headers: {
          'x-user-id': testUser1Id,
        },
        payload: messageData,
      });

      expect(response.statusCode).toBe(422);

      const body = response.json();
      expect(body).toHaveProperty('success', false);
      expect(body.error).toHaveProperty('code', 'VALIDATION_ERROR');
    });
  });

  describe('GET /api/messages', () => {
    beforeEach(async () => {
      // Create test messages
      await prisma.message.createMany({
        data: [
          {
            conversationId: testConversationId,
            senderId: testUser1Id,
            content: { text: 'Message 1' },
            type: 'text',
          },
          {
            conversationId: testConversationId,
            senderId: testUser2Id,
            content: { text: 'Message 2' },
            type: 'text',
          },
          {
            conversationId: testConversationId,
            senderId: testUser1Id,
            content: { text: 'Message 3' },
            type: 'text',
          },
        ],
      });
    });

    it('should list messages in a conversation', async () => {
      const response = await app.inject({
        method: 'GET',
        url: `/api/messages?conversationId=${testConversationId}`,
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

    it('should support limit parameter', async () => {
      const response = await app.inject({
        method: 'GET',
        url: `/api/messages?conversationId=${testConversationId}&limit=2`,
        headers: {
          'x-user-id': testUser1Id,
        },
      });

      expect(response.statusCode).toBe(200);

      const body = response.json();
      expect(body.success).toBe(true);
      expect(body.data.length).toBeLessThanOrEqual(2);
    });

    it('should support pagination with before cursor', async () => {
      // Get first set of messages
      const firstResponse = await app.inject({
        method: 'GET',
        url: `/api/messages?conversationId=${testConversationId}&limit=1`,
        headers: {
          'x-user-id': testUser1Id,
        },
      });

      const firstBody = firstResponse.json();
      const firstMessageId = firstBody.data[0].id;

      // Get messages before the first one
      const response = await app.inject({
        method: 'GET',
        url: `/api/messages?conversationId=${testConversationId}&before=${firstMessageId}`,
        headers: {
          'x-user-id': testUser1Id,
        },
      });

      expect(response.statusCode).toBe(200);

      const body = response.json();
      expect(body.success).toBe(true);
      expect(Array.isArray(body.data)).toBe(true);
    });

    it('should fail without conversationId parameter', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/api/messages',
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
        url: `/api/messages?conversationId=${testConversationId}`,
      });

      expect(response.statusCode).toBe(401);
    });
  });

  describe('GET /api/messages/:id', () => {
    beforeEach(async () => {
      // Create a test message
      const message = await prisma.message.create({
        data: {
          conversationId: testConversationId,
          senderId: testUser1Id,
          content: { text: 'Test message' },
          type: 'text',
        },
      });
      testMessageId = message.id;
    });

    it('should get message by ID', async () => {
      const response = await app.inject({
        method: 'GET',
        url: `/api/messages/${testMessageId}`,
        headers: {
          'x-user-id': testUser1Id,
        },
      });

      expect(response.statusCode).toBe(200);

      const body = response.json();
      expect(body).toHaveProperty('success', true);
      expect(body).toHaveProperty('data');
      expect(body.data).toHaveProperty('id', testMessageId);
    });

    it('should return 404 for non-existent message', async () => {
      const fakeId = '00000000-0000-0000-0000-000000000000';
      const response = await app.inject({
        method: 'GET',
        url: `/api/messages/${fakeId}`,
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
        url: '/api/messages/invalid-uuid',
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
        url: `/api/messages/${testMessageId}`,
      });

      expect(response.statusCode).toBe(401);
    });
  });

  describe('PUT /api/messages/:id', () => {
    beforeEach(async () => {
      // Create a test message
      const message = await prisma.message.create({
        data: {
          conversationId: testConversationId,
          senderId: testUser1Id,
          content: { text: 'Original content' },
          type: 'text',
        },
      });
      testMessageId = message.id;
    });

    it('should update message content', async () => {
      const updateData = {
        content: { text: 'Updated content' },
      };

      const response = await app.inject({
        method: 'PUT',
        url: `/api/messages/${testMessageId}`,
        headers: {
          'x-user-id': testUser1Id,
        },
        payload: updateData,
      });

      expect(response.statusCode).toBe(200);

      const body = response.json();
      expect(body).toHaveProperty('success', true);
      expect(body.data.content).toHaveProperty('text', 'Updated content');
      expect(body.data).toHaveProperty('isEdited', true);
    });

    it('should fail without required content field', async () => {
      const updateData = {};

      const response = await app.inject({
        method: 'PUT',
        url: `/api/messages/${testMessageId}`,
        headers: {
          'x-user-id': testUser1Id,
        },
        payload: updateData,
      });

      expect(response.statusCode).toBe(422);

      const body = response.json();
      expect(body).toHaveProperty('success', false);
      expect(body.error).toHaveProperty('code', 'VALIDATION_ERROR');
    });

    it('should return 404 for non-existent message', async () => {
      const fakeId = '00000000-0000-0000-0000-000000000000';
      const updateData = { content: { text: 'Updated' } };

      const response = await app.inject({
        method: 'PUT',
        url: `/api/messages/${fakeId}`,
        headers: {
          'x-user-id': testUser1Id,
        },
        payload: updateData,
      });

      expect(response.statusCode).toBe(404);
    });

    it('should require authentication', async () => {
      const updateData = { content: { text: 'Updated' } };

      const response = await app.inject({
        method: 'PUT',
        url: `/api/messages/${testMessageId}`,
        payload: updateData,
      });

      expect(response.statusCode).toBe(401);
    });
  });

  describe('DELETE /api/messages/:id', () => {
    beforeEach(async () => {
      // Create a test message
      const message = await prisma.message.create({
        data: {
          conversationId: testConversationId,
          senderId: testUser1Id,
          content: { text: 'To be deleted' },
          type: 'text',
        },
      });
      testMessageId = message.id;
    });

    it('should delete message (soft delete)', async () => {
      const response = await app.inject({
        method: 'DELETE',
        url: `/api/messages/${testMessageId}`,
        headers: {
          'x-user-id': testUser1Id,
        },
      });

      expect(response.statusCode).toBe(200);

      const body = response.json();
      expect(body).toHaveProperty('success', true);
      expect(body.data).toHaveProperty('message');
    });

    it('should return 404 for non-existent message', async () => {
      const fakeId = '00000000-0000-0000-0000-000000000000';

      const response = await app.inject({
        method: 'DELETE',
        url: `/api/messages/${fakeId}`,
        headers: {
          'x-user-id': testUser1Id,
        },
      });

      expect(response.statusCode).toBe(404);
    });

    it('should require authentication', async () => {
      const response = await app.inject({
        method: 'DELETE',
        url: `/api/messages/${testMessageId}`,
      });

      expect(response.statusCode).toBe(401);
    });
  });
});
