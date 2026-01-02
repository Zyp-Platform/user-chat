/**
 * Environment Variable Type Declarations
 *
 * Supports both Vite (import.meta.env) and Webpack (process.env) patterns.
 */

interface ImportMetaEnv {
  /** Base URL for API requests */
  readonly VITE_API_URL?: string;
  /** Development mode flag */
  readonly DEV?: boolean;
  /** Production mode flag */
  readonly PROD?: boolean;
  /** Mode string */
  readonly MODE?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

declare namespace NodeJS {
  interface ProcessEnv {
    /** API URL for Webpack builds */
    USER_CHAT_API_URL?: string;
    /** Node environment */
    NODE_ENV?: 'development' | 'production' | 'test';
  }
}
