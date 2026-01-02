/**
 * ProtectedRoute Component
 * Protects routes based on authentication and role requirements
 */

import type { ReactNode } from 'react';

export interface ProtectedRouteProps {
  children?: ReactNode;
  role?: 'admin' | 'user';
}

/**
 * ProtectedRoute - App-level route protection
 *
 * Note: This is a simple wrapper for app-level routing.
 * For standalone mode, apps manage their own authentication.
 * For shell integration, the shell handles auth and passes session data.
 */
export function ProtectedRoute({ children, role }: ProtectedRouteProps) {
  // In shell integration mode, auth is handled by the shell
  // This component is primarily for standalone dev mode

  // For now, we'll render children directly
  // Auth logic should be added based on app's auth strategy
  // (e.g., checking session context from shell, or local auth store)

  // TODO: Add actual auth checks when implementing auth integration
  // For role-based protection:
  // - Check if user is authenticated
  // - Check if user has required role
  // - Redirect or show error if not authorized

  // Suppress unused variable warning for role until auth is implemented
  void role;

  return <>{children}</>;
}
