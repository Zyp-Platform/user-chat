/**
 * useNavigation Hook
 *
 * Provides a navigate function for shell integration.
 * - When onNavigate prop is provided: Uses the callback from DashboardProps
 * - When onNavigate is not provided: Uses React Router's useNavigate hook
 *
 * IMPORTANT: Never use window.location for navigation as it causes full page
 * reloads and breaks SPA state. React Router is shared as a singleton via
 * Module Federation, so useNavigate works across shell and SPA boundaries.
 *
 * @param onNavigate - Optional navigation callback from shell (DashboardProps)
 */

import { useCallback } from 'react';
import { useNavigate as useRouterNavigate } from 'react-router-dom';

export function useNavigation(onNavigate?: (path: string) => void) {
  // React Router's navigate - available because Router is a shared MF singleton
  const routerNavigate = useRouterNavigate();

  const navigate = useCallback(
    (path: string) => {
      if (onNavigate) {
        // Shell explicitly provided navigation callback - use it
        onNavigate(path);
      } else {
        // Use React Router (shared singleton via Module Federation)
        routerNavigate(path);
      }
    },
    [onNavigate, routerNavigate]
  );

  return { navigate };
}
