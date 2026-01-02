/**
 * AdminHome Dashboard
 *
 * Platform administration interface for admins.
 * Provides access to user management, reports, and system overview.
 *
 * Uses React Router (shared singleton via Module Federation) for path detection.
 */

import { Suspense, lazy } from 'react';
import { useLocation } from 'react-router-dom';
import type { DashboardProps } from './types';

// Lazy load admin pages
const AdminDashboard = lazy(() =>
  import('../pages/AdminDashboard').then((m) => ({ default: m.default }))
);

const AdminUsers = lazy(() =>
  import('../pages/AdminUsers').then((m) => ({ default: m.default }))
);

const AdminUserDetail = lazy(() =>
  import('../pages/AdminUserDetail').then((m) => ({ default: m.default }))
);

const AdminReports = lazy(() =>
  import('../pages/AdminReports').then((m) => ({ default: m.default }))
);

/**
 * Loading fallback for lazy-loaded pages
 */
function PageLoadingFallback() {
  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4" />
        <p className="text-muted-foreground">Loading admin panel...</p>
      </div>
    </div>
  );
}

export function AdminHome({ user, onNavigate }: DashboardProps) {
  // Use React Router's location (shared singleton via Module Federation)
  const location = useLocation();
  const currentPath = location.pathname;

  // Verify admin access
  if (!user || user.role.name !== 'admin') {
    return (
      <div
        data-testid="dashboard-container"
        className="min-h-screen flex items-center justify-center bg-gray-50"
      >
        <div className="text-center">
          <h1 className="text-2xl font-bold text-red-600 mb-2">Access Denied</h1>
          <p className="text-muted-foreground">
            You do not have permission to access this area.
          </p>
        </div>
      </div>
    );
  }

  // Admin user detail route (matches /admin/users/:id or /core/user-chat/admin/users/:id)
  const isUserDetail = currentPath.match(/\/admin\/users\/[^/]+$/);
  if (isUserDetail) {
    return (
      <div data-testid="dashboard-container" className="user-chat-app">
        <Suspense fallback={<PageLoadingFallback />}>
          <AdminUserDetail onNavigate={onNavigate} />
        </Suspense>
      </div>
    );
  }

  // Admin users list
  const isUsersList =
    currentPath === '/admin/users' ||
    currentPath.endsWith('/admin/users') ||
    currentPath.includes('/admin/users');
  if (isUsersList && !isUserDetail) {
    return (
      <div data-testid="dashboard-container" className="user-chat-app">
        <Suspense fallback={<PageLoadingFallback />}>
          <AdminUsers onNavigate={onNavigate} />
        </Suspense>
      </div>
    );
  }

  // Admin reports
  const isReports =
    currentPath === '/admin/reports' || currentPath.includes('/admin/reports');
  if (isReports) {
    return (
      <div data-testid="dashboard-container" className="user-chat-app">
        <Suspense fallback={<PageLoadingFallback />}>
          <AdminReports onNavigate={onNavigate} />
        </Suspense>
      </div>
    );
  }

  // Default: Admin dashboard
  return (
    <div data-testid="dashboard-container" className="user-chat-app">
      <Suspense fallback={<PageLoadingFallback />}>
        <AdminDashboard onNavigate={onNavigate} />
      </Suspense>
    </div>
  );
}

export default AdminHome;
