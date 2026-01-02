/**
 * Test Utilities for User Chat Frontend
 *
 * Provides wrapped render function with all necessary providers
 *
 * Usage:
 * ```tsx
 * import { render, screen, fireEvent } from './test-utils'
 *
 * test('my test', () => {
 *   render(<ChatComponent />)
 *   expect(screen.getByText('...')).toBeInTheDocument()
 * })
 * ```
 */

/* eslint-disable react-refresh/only-export-components */
import React, { ReactElement, ReactNode } from 'react';
import { render, RenderOptions } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';

/**
 * Wrapper component that provides all necessary contexts
 */
function AllProviders({ children }: { children: ReactNode }) {
  return <BrowserRouter>{children}</BrowserRouter>;
}

/**
 * Custom render function with all providers
 */
export function customRender(
  ui: ReactElement,
  options?: Omit<RenderOptions, 'wrapper'>
) {
  return render(ui, { wrapper: AllProviders, ...options });
}

// Re-export everything from @testing-library/react
export * from '@testing-library/react';
export { customRender as render };
export { default as userEvent } from '@testing-library/user-event';
