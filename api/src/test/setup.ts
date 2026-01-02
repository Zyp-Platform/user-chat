/**
 * Vitest Test Setup
 * Runs before all tests to configure the test environment
 */

import { beforeAll, afterAll, beforeEach, afterEach } from 'vitest';
import { prisma } from '../database/index.js';

/**
 * Global test setup - runs once before all tests
 */
beforeAll(async () => {
  // Set test environment
  process.env.NODE_ENV = 'test';
  process.env.LOG_LEVEL = 'silent'; // Suppress logs during tests

  // Ensure database URL is set for tests (PostgreSQL connection string)
  if (!process.env.DATABASE_URL) {
    process.env.DATABASE_URL = 'postgresql://zyp:zyp_dev@localhost:5432/zyp_user_chat';
  }

  // Connect to database
  await prisma.$connect();
});

/**
 * Global test teardown - runs once after all tests
 */
afterAll(async () => {
  // Disconnect from database
  await prisma.$disconnect();
});

/**
 * Before each test
 */
beforeEach(async () => {
  // Reset mocks if needed
});

/**
 * After each test
 */
afterEach(async () => {
  // Clean up test-specific data
});
