/**
 * Database Connection Module
 * Manages Prisma Client connection lifecycle
 */

import { PrismaClient } from '../../prisma/generated/client/index.js';

export const prisma = new PrismaClient({
  log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
});

/**
 * Pool-compatible interface for tests
 * Wraps Prisma's $queryRawUnsafe to provide pg-like query interface
 */
export const pool = {
  query: async (text: string, params?: unknown[]) => {
    const result = await prisma.$queryRawUnsafe(text, ...(params || []));
    return { rows: result as unknown[] };
  },
  end: async () => {
    await prisma.$disconnect();
  },
};

/**
 * Connect to database
 */
export async function connectDatabase(): Promise<void> {
  try {
    await prisma.$connect();
    console.log('✅ Database connected');
  } catch (error) {
    console.error('❌ Database connection failed:', error);
    throw error;
  }
}

/**
 * Disconnect from database
 */
export async function disconnectDatabase(): Promise<void> {
  await prisma.$disconnect();
  console.log('❌ Database disconnected');
}

/**
 * Health check for database connection
 */
export async function checkDatabaseHealth(): Promise<boolean> {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return true;
  } catch (error) {
    console.error('Database health check failed:', error);
    return false;
  }
}
