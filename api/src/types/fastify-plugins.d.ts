declare module '@zyp/fastify-plugins' {
  export { default as errorHandler } from '@zyp/fastify-plugins/dist/error-handler.js';
  export { default as responseHelpers } from '@zyp/fastify-plugins/dist/response-helpers.js';
  export { default as appAuth } from '@zyp/fastify-plugins/dist/app-auth.js';
  export * from '@zyp/fastify-plugins/dist/errors.js';
}
