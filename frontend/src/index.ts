/**
 * user-chat-frontend exports
 *
 * Module Federation Entry Points (Primary):
 * - PublicHome: Landing page for unauthenticated users
 * - UserHome: Main chat interface for authenticated users
 * - AdminHome: Platform administration for admins
 *
 * Legacy Exports (for backwards compatibility):
 * - UserChatApp: Original composable app component
 *
 * NOTE: The dashboard components are the canonical entry points for
 * Module Federation. They are exposed in vite.config.ts and defined
 * in the SPA manifest (manifests/user-chat.manifest.json).
 */

// Dashboard entry points (Module Federation exports)
export { PublicHome, UserHome, AdminHome } from './dashboards';
export type { DashboardProps, DashboardUser, ThemeMode, CommunityTheme } from './dashboards';

// Legacy exports (backwards compatibility)
export { UserChatApp } from './App';
export type { SessionState } from './App';
