/**
 * UserHome Dashboard
 *
 * Main chat interface for authenticated users.
 * Wraps the Conversations page with shell context integration.
 *
 * Uses React Router (shared singleton via Module Federation) for path detection.
 */

import { Suspense, lazy } from 'react';
import { useLocation } from 'react-router-dom';
import type { DashboardProps } from './types';

// Lazy load the Conversations page
const Conversations = lazy(() =>
  import('../pages/Conversations').then((m) => ({ default: m.default }))
);

const ConversationDetail = lazy(() =>
  import('../pages/ConversationDetail').then((m) => ({ default: m.default }))
);

/**
 * Loading fallback for lazy-loaded pages
 */
function PageLoadingFallback() {
  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4" />
        <p className="text-muted-foreground">Loading...</p>
      </div>
    </div>
  );
}

export function UserHome({ user, onNavigate }: DashboardProps) {
  // Use React Router's location (shared singleton via Module Federation)
  const location = useLocation();
  const currentPath = location.pathname;

  // Shell protects this route - user should always exist
  if (!user) {
    return null;
  }

  // Conversation detail route (matches /conversations/:id or /core/user-chat/user/conversations/:id)
  const isConversationDetail =
    (currentPath.includes('/conversations/') && !currentPath.endsWith('/conversations/')) ||
    currentPath.match(/\/conversations\/[^/]+$/);

  if (isConversationDetail) {
    return (
      <div data-testid="dashboard-container" className="user-chat-app">
        <Suspense fallback={<PageLoadingFallback />}>
          <ConversationDetail />
        </Suspense>
      </div>
    );
  }

  // Default: Conversations list
  return (
    <div data-testid="dashboard-container" className="user-chat-app">
      <Suspense fallback={<PageLoadingFallback />}>
        <Conversations onNavigate={onNavigate} />
      </Suspense>
    </div>
  );
}

export default UserHome;
