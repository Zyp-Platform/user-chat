/**
 * useNavigation Hook
 *
 * Provides unified navigation for shell and standalone modes.
 * - Shell mode: Uses onNavigate callback provided by shell
 * - Standalone mode: Uses React Router's navigate function
 *
 * @example
 * ```typescript
 * function MyComponent({ onNavigate }: DashboardProps) {
 *   const { navigate } = useNavigation(onNavigate);
 *
 *   return (
 *     <button onClick={() => navigate('/core/user-chat/user/conversations')}>
 *       View Conversations
 *     </button>
 *   );
 * }
 * ```
 */

import { useCallback } from 'react';
import { useNavigate as useRouterNavigate } from 'react-router-dom';

export interface UseNavigationOptions {
  /**
   * Base path for relative navigation within this SPA.
   * Defaults to '/core/user-chat'
   */
  basePath?: string;
}

export interface UseNavigationReturn {
  /**
   * Navigate to a path.
   * - Absolute paths (starting with /) are used as-is
   * - Relative paths are prefixed with basePath
   */
  navigate: (path: string) => void;

  /**
   * Navigate to a path within the current SPA (user-chat)
   */
  navigateInternal: (path: string) => void;

  /**
   * Navigate to the user-core SPA for authentication
   */
  navigateToAuth: (action: 'login' | 'register' | 'logout') => void;
}

/**
 * Navigation hook for shell integration.
 *
 * @param onNavigate - Shell's navigation callback (from DashboardProps)
 * @param options - Navigation options
 */
export function useNavigation(
  onNavigate?: (path: string) => void,
  options: UseNavigationOptions = {}
): UseNavigationReturn {
  const { basePath = '/core/user-chat' } = options;
  const routerNavigate = useRouterNavigate();

  const navigate = useCallback(
    (path: string) => {
      if (onNavigate) {
        // Shell mode: delegate to shell for all navigation
        onNavigate(path);
      } else {
        // Standalone mode: use React Router
        routerNavigate(path);
      }
    },
    [onNavigate, routerNavigate]
  );

  const navigateInternal = useCallback(
    (path: string) => {
      // Ensure path is relative to this SPA
      const fullPath = path.startsWith('/') ? `${basePath}${path}` : `${basePath}/${path}`;
      navigate(fullPath);
    },
    [navigate, basePath]
  );

  const navigateToAuth = useCallback(
    (action: 'login' | 'register' | 'logout') => {
      const authPaths = {
        login: '/core/user-core/public/auth/login',
        register: '/core/user-core/public/auth/register',
        logout: '/core/user-core/public/auth/logout',
      };
      navigate(authPaths[action]);
    },
    [navigate]
  );

  return { navigate, navigateInternal, navigateToAuth };
}

export default useNavigation;
