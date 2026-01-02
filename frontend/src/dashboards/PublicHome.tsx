/**
 * PublicHome Dashboard
 *
 * Landing page for unauthenticated users.
 * Prompts users to sign in to access chat features.
 */

import type { DashboardProps } from './types';

export function PublicHome({ onNavigate, theme }: DashboardProps) {
  return (
    <div
      data-testid="dashboard-container"
      className={`min-h-screen flex items-center justify-center ${
        theme === 'dark' ? 'bg-gray-900 text-white' : 'bg-gray-50 text-gray-900'
      }`}
    >
      <div className="text-center max-w-md mx-auto p-8">
        <div className="mb-8">
          <svg
            className="w-16 h-16 mx-auto text-primary mb-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
            />
          </svg>
          <h1 className="text-3xl font-bold mb-2">User Chat</h1>
          <p className="text-muted-foreground">
            Connect with others through secure, real-time messaging.
          </p>
        </div>

        <div className="space-y-4">
          <button
            onClick={() => onNavigate('/core/user-core/public/auth/login')}
            className="w-full px-6 py-3 bg-primary text-primary-foreground rounded-lg font-medium hover:bg-primary/90 transition-colors"
          >
            Sign In to Chat
          </button>
          <p className="text-sm text-muted-foreground">
            Don't have an account?{' '}
            <button
              onClick={() => onNavigate('/core/user-core/public/auth/register')}
              className="text-primary hover:underline"
            >
              Create one
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}

export default PublicHome;
