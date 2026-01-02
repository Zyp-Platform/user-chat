/**
 * Bootstrap Entry Point for Module Federation
 *
 * This file is loaded dynamically to ensure all shared dependencies
 * are properly initialized before the app renders.
 *
 * - Standalone mode: Renders full app with BrowserRouter
 * - Shell mode: Dashboards are loaded directly via MF, this isn't used
 */
import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import './index.css';

// Lazy load the standalone app to enable proper code splitting
const App = React.lazy(() => import('./App'));

const container = document.getElementById('root');
if (container) {
  const root = createRoot(container);
  root.render(
    <React.StrictMode>
      <BrowserRouter>
        <React.Suspense
          fallback={
            <div className="flex items-center justify-center min-h-screen">
              <div className="text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4" />
                <p className="text-muted-foreground">Loading...</p>
              </div>
            </div>
          }
        >
          <App />
        </React.Suspense>
      </BrowserRouter>
    </React.StrictMode>
  );
}
