/**
 * Server Entry Point
 * Starts the Fastify server and handles graceful shutdown
 */

import { createApp } from './app.js';
import { connectDatabase, disconnectDatabase } from './database/index.js';

/**
 * Start the server
 */
async function start() {
  try {
    // Connect to database
    await connectDatabase();

    const app = await createApp();
    const port = parseInt(process.env.PORT || '3004', 10);
    const host = process.env.HOST || '0.0.0.0';

    await app.listen({ port, host });

    console.log(`
🚀 User Chat API ready at http://${host}:${port}
📊 Health check: http://${host}:${port}/health
📊 DB Health: http://${host}:${port}/health/db
📚 API Documentation: http://${host}:${port}/docs
    `);
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

// Graceful shutdown handlers
process.on('SIGINT', async () => {
  console.log('\n🛑 Received SIGINT, shutting down gracefully...');
  await disconnectDatabase();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  console.log('\n🛑 Received SIGTERM, shutting down gracefully...');
  await disconnectDatabase();
  process.exit(0);
});

// Start server if this file is run directly
if (import.meta.url === `file://${process.argv[1]}`) {
  start();
}
