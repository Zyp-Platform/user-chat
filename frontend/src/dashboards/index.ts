/**
 * Dashboard Entry Points
 *
 * This module exports the dashboard components that are exposed
 * via Module Federation for shell integration.
 *
 * Core SPA Entry Points:
 * - PublicHome: Landing page for unauthenticated users
 * - UserHome: Main interface for authenticated users
 * - AdminHome: Platform administration for admins
 */

// Dashboard components
export { PublicHome, default as PublicHomeDefault } from './PublicHome';
export { UserHome, default as UserHomeDefault } from './UserHome';
export { AdminHome, default as AdminHomeDefault } from './AdminHome';

// Types
export type { DashboardProps, DashboardUser, ThemeMode, CommunityTheme } from './types';
