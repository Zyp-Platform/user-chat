/**
 * Health Routes Tests
 * Tests for health check endpoints
 */

import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { createApp } from '../app.js';
import type { FastifyInstance } from 'fastify';

describe('Health Routes', () => {
  let app: FastifyInstance;

  beforeAll(async () => {
    app = await createApp();
    await app.ready();
  });

  afterAll(async () => {
    await app.close();
  });

  describe('GET /health', () => {
    it('should return health status', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/health',
      });

      expect(response.statusCode).toBe(200);

      const body = response.json();
      expect(body).toHaveProperty('status', 'ok');
    });

    it('should respond quickly', async () => {
      const startTime = Date.now();
      const response = await app.inject({
        method: 'GET',
        url: '/health',
      });
      const duration = Date.now() - startTime;

      expect(response.statusCode).toBe(200);
      expect(duration).toBeLessThan(100); // Should respond in less than 100ms
    });
  });

  describe('GET /health/db', () => {
    it('should return database health status', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/health/db',
      });

      expect(response.statusCode).toBe(200);

      const body = response.json();
      expect(body).toHaveProperty('status');
      expect(body).toHaveProperty('database');
    });

    it('should confirm database connection is active', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/health/db',
      });

      const body = response.json();
      expect(body.database).toBe(true);
      expect(body.status).toBe('ok');
    });
  });
});
