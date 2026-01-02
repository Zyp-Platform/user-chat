import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import federation from '@originjs/vite-plugin-federation';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const APP_PORT = parseInt(process.env.VITE_PORT || '3204', 10);
const API_TARGET = process.env.VITE_API_URL || 'http://localhost:3204';

/**
 * Shared dependencies for Module Federation
 * Versions MUST match pnpm-workspace.yaml catalog exactly
 */
const SHARED_DEPS = {
  react: { singleton: true, requiredVersion: '19.2.0', eager: true },
  'react-dom': { singleton: true, requiredVersion: '19.2.0', eager: true },
  'react-router-dom': { singleton: true, requiredVersion: '7.9.4', eager: true },
  zustand: { singleton: true, requiredVersion: '5.0.8', eager: true },
  '@zyp/auth-store': { singleton: true, eager: true },
  '@zyp/ui-core': { singleton: true, eager: true },
  '@zyp/api-client': { singleton: true, eager: true },
};

export default defineConfig({
  plugins: [
    react({ jsxRuntime: 'automatic' }),
    federation({
      name: 'user_chat', // Module Federation container name (underscores, no hyphens)
      filename: 'remoteEntry.js',
      exposes: {
        // Core SPA entry points
        './PublicHome': './src/dashboards/PublicHome.tsx',
        './UserHome': './src/dashboards/UserHome.tsx',
        './AdminHome': './src/dashboards/AdminHome.tsx',
      },
      shared: SHARED_DEPS,
    }),
  ],
  server: {
    port: APP_PORT,
    strictPort: true,
    host: 'localhost',
    cors: true,
    headers: {
      // CORS headers required for Module Federation
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, PATCH, OPTIONS',
      'Access-Control-Allow-Headers': 'X-Requested-With, content-type, Authorization',
    },
    proxy: { '/api': { target: API_TARGET, changeOrigin: true, ws: true } },
  },
  build: {
    target: 'esnext', // Required for Module Federation
    minify: false, // Required for Module Federation
    sourcemap: true,
    cssCodeSplit: false, // Required for Module Federation
    rollupOptions: {
      output: {
        dir: 'dist',
        // Note: manualChunks removed - incompatible with Module Federation shared deps
        entryFileNames: 'assets/[name].[hash].js',
        chunkFileNames: 'assets/[name].[hash].js',
        assetFileNames: ({ name }) => {
          if (/\.css$/.test(name ?? '')) return 'assets/[name].[hash][extname]';
          if (/\.(png|jpg|jpeg|gif|svg)$/.test(name ?? '')) return 'assets/[name].[hash][extname]';
          if (/\.(woff|woff2|eot|ttf|otf)$/.test(name ?? '')) return 'assets/[name].[hash][extname]';
          return 'assets/[name].[hash][extname]';
        },
      },
    },
  },
  resolve: {
    alias: {
      '@': resolve(__dirname, './src'),
      '@manifest': resolve(__dirname, './src/nav.manifest.ts'),

    },
  },
  test: {
    globals: true,
    environment: 'happy-dom',
    setupFiles: ['./src/__tests__/setup.ts'],
    exclude: [
      'node_modules',
      'dist',
      'e2e',
      '.idea',
      '.git',
      '.cache',
    ],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      include: ['src/**/*.{ts,tsx}'],
      exclude: [
        'node_modules/',
        'src/__tests__/',
        '**/*.d.ts',
        '**/*.config.*',
        '**/mockData',
        'dist/',
        '.next/',
        'src/main.tsx',
        'src/index.ts',
        'src/App.tsx',
        'src/pages/**',
        'src/types/**',
        'src/lib/stores/**',
        'src/lib/hooks/**',
        'src/lib/utils/api-client.ts',
        'src/lib/contracts.ts',
        'src/lib/types/auth.ts',
        'src/components/conversations/QuickReplyChips.tsx',
        'src/components/ui/SkeletonConversation.tsx',
        'src/components/ui/SkeletonMessage.tsx',
        'src/components/ui/badge.tsx',
      ],
      thresholds: {
        lines: 80,
        functions: 75,
        branches: 80,
        statements: 80,
      },
    },
  },
});
