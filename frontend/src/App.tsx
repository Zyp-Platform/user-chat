import { ReactNode, Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ProtectedRoute } from './components/ProtectedRoute';
import type { User } from './types/contracts';

/**
 * Session state type
 */
export interface SessionState {
  user?: User;
  isAuthenticated?: boolean;
}


// Lazy load pages to avoid path alias resolution issues in module federation
// When App.tsx is imported by Next.js, it can't resolve Vite's @/ aliases
// Dynamic imports work around this by deferring resolution until runtime
const Conversations = lazy(() =>
  import('./pages/Conversations').then((m) => ({ default: m.default }))
);
const ConversationDetail = lazy(() =>
  import('./pages/ConversationDetail').then((m) => ({ default: m.default }))
);
const AdminDashboard = lazy(() =>
  import('./pages/AdminDashboard').then((m) => ({ default: m.default }))
);
const AdminUsers = lazy(() => import('./pages/AdminUsers').then((m) => ({ default: m.default })));
const AdminUserDetail = lazy(() =>
  import('./pages/AdminUserDetail').then((m) => ({ default: m.default }))
);
const AdminReports = lazy(() =>
  import('./pages/AdminReports').then((m) => ({ default: m.default }))
);

interface AppProps {
  currentPath?: string;
  session?: SessionState | null;
  onNavigate?: (path: string) => void;
  children?: ReactNode;
}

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

/**
 * Render page based on current path
 * Used when app is mounted in shell (no BrowserRouter)
 */
function renderPage(path: string, onNavigate?: (path: string) => void): ReactNode {
  // Default/home route
  if (path === '/' || path === '/messaging') {
    return (
      <Suspense fallback={<PageLoadingFallback />}>
        <Conversations onNavigate={onNavigate} />
      </Suspense>
    );
  }

  // Conversation detail routes
  if (path.startsWith('/conversations/')) {
    return (
      <Suspense fallback={<PageLoadingFallback />}>
        <ConversationDetail />
      </Suspense>
    );
  }

  if (path === '/conversations') {
    return (
      <Suspense fallback={<PageLoadingFallback />}>
        <Conversations onNavigate={onNavigate} />
      </Suspense>
    );
  }

  // Admin routes
  if (path === '/admin') {
    return (
      <ProtectedRoute role="admin">
        <Suspense fallback={<PageLoadingFallback />}>
          <AdminDashboard onNavigate={onNavigate} />
        </Suspense>
      </ProtectedRoute>
    );
  }

  if (path === '/admin/users') {
    return (
      <ProtectedRoute role="admin">
        <Suspense fallback={<PageLoadingFallback />}>
          <AdminUsers onNavigate={onNavigate} />
        </Suspense>
      </ProtectedRoute>
    );
  }

  if (path.startsWith('/admin/users/')) {
    return (
      <ProtectedRoute role="admin">
        <Suspense fallback={<PageLoadingFallback />}>
          <AdminUserDetail onNavigate={onNavigate} />
        </Suspense>
      </ProtectedRoute>
    );
  }

  if (path === '/admin/reports') {
    return (
      <ProtectedRoute role="admin">
        <Suspense fallback={<PageLoadingFallback />}>
          <AdminReports onNavigate={onNavigate} />
        </Suspense>
      </ProtectedRoute>
    );
  }

  // Default: conversations list
  return (
    <Suspense fallback={<PageLoadingFallback />}>
      <Conversations onNavigate={onNavigate} />
    </Suspense>
  );
}

/**
 * UserChatApp - Composable app for mounting in shell
 *
 * When used in shell (no BrowserRouter):
 * - currentPath: the current URL path from shell router
 * - session: session context from shell
 * - onNavigate: callback for safe navigation
 *
 * When used standalone with BrowserRouter:
 * - Use StandaloneApp wrapper below (has BrowserRouter)
 */
export function UserChatApp({ currentPath = '/', onNavigate }: AppProps) {
  return <div className="user-chat-app">{renderPage(currentPath, onNavigate)}</div>;
}

/**
 * StandaloneApp - Used only when running user-chat standalone (dev mode)
 * Wraps UserChatApp with BrowserRouter for local development
 */
export function StandaloneApp() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/conversations" replace />} />
        <Route path="/conversations" element={<Conversations />} />
        <Route path="/conversations/:id" element={<ConversationDetail />} />

        {/* Admin routes - protected by role */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute role="admin">
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/users"
          element={
            <ProtectedRoute role="admin">
              <AdminUsers />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/users/:id"
          element={
            <ProtectedRoute role="admin">
              <AdminUserDetail />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/reports"
          element={
            <ProtectedRoute role="admin">
              <AdminReports />
            </ProtectedRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

// Default export for federation (UserChatApp for shell integration)
export default UserChatApp;
