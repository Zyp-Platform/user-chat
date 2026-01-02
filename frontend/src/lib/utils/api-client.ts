/**
 * API Client Utilities
 *
 * Migrated to use @zyp/api-client package for centralized implementation
 * Maintains backward compatibility with existing code
 */

import { createApiClient, type ApiResponse } from '@zyp/api-client';

/**
 * Get authentication token from auth store
 */
function getAuthToken(): string | null {
  if (typeof window === 'undefined') return null;

  try {
    const stored = localStorage.getItem('auth-storage');
    if (!stored) return null;

    const data = JSON.parse(stored);
    return data.state?.accessToken || null;
  } catch {
    return null;
  }
}

/**
 * Get base URL for API requests
 * Supports both Vite (import.meta.env) and Webpack (process.env) conventions
 */
function getBaseUrl(): string {
  // Check Vite env first (import.meta.env.VITE_API_URL)
  if (typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_URL) {
    return import.meta.env.VITE_API_URL;
  }
  // Fall back to process.env for Webpack builds
  if (typeof process !== 'undefined' && process.env?.USER_CHAT_API_URL) {
    return process.env.USER_CHAT_API_URL;
  }
  return 'http://localhost:3204';
}

/**
 * Handle unauthorized responses by dispatching auth:unauthorized event
 */
function onUnauthorized(): void {
  if (typeof window !== 'undefined') {
    const event = new CustomEvent('auth:unauthorized');
    window.dispatchEvent(event);
  }
}

/**
 * Singleton API client instance
 * Configured with auth token handling and unauthorized callback
 */
export const apiClient = createApiClient({
  getBaseUrl,
  getAuthToken,
  onUnauthorized,
  retries: 3,
});

/**
 * Typed convenience functions for API requests
 * Maintained for backward compatibility
 */

export async function apiGet<T>(
  path: string,
  options?: { headers?: HeadersInit; token?: string; retries?: number }
): Promise<ApiResponse<T>> {
  return apiClient.get<T>(path, options);
}

export async function apiPost<T>(
  path: string,
  body?: unknown,
  options?: { headers?: HeadersInit; token?: string; retries?: number }
): Promise<ApiResponse<T>> {
  return apiClient.post<T>(path, body, options);
}

export async function apiPut<T>(
  path: string,
  body?: unknown,
  options?: { headers?: HeadersInit; token?: string; retries?: number }
): Promise<ApiResponse<T>> {
  return apiClient.put<T>(path, body, options);
}

export async function apiPatch<T>(
  path: string,
  body?: unknown,
  options?: { headers?: HeadersInit; token?: string; retries?: number }
): Promise<ApiResponse<T>> {
  return apiClient.patch<T>(path, body, options);
}

export async function apiDelete<T>(
  path: string,
  options?: { headers?: HeadersInit; token?: string; retries?: number }
): Promise<ApiResponse<T>> {
  return apiClient.delete<T>(path, options);
}

// Re-export ApiResponse type for convenience
export type { ApiResponse };
