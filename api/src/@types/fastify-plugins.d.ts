/**
 * Type declarations for @zyp/fastify-plugins
 * Re-exports the types from the workspace package
 */
declare module '@zyp/fastify-plugins' {
  export { default as responseHelpers } from '../../../packages/fastify-plugins/dist/response-helpers.js';
  export { default as appAuth } from '../../../packages/fastify-plugins/dist/app-auth.js';
  export type { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
}
