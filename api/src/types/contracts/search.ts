/**
 * Search Contract
 * Types for search operations
 */

import { z } from 'zod';

// ============================================================================
// TypeScript Interfaces
// ============================================================================

/**
 * Search query parameters
 */
export interface SearchQuery {
  q: string;
}

/**
 * User search result (from user-core)
 */
export interface UserSearchResult {
  id: string;
  username: string;
  displayName?: string;
  avatarUrl?: string;
  status: string;
}

// ============================================================================
// Zod Validation Schemas
// ============================================================================

export const searchQuerySchema = z.object({
  q: z.string().min(1).max(200),
});

export const userSearchResultSchema = z.object({
  id: z.string(),
  username: z.string(),
  displayName: z.string().optional(),
  avatarUrl: z.string().optional(),
  status: z.string(),
});

// ============================================================================
// Type Inference
// ============================================================================

export type SearchQuerySchema = z.infer<typeof searchQuerySchema>;
export type UserSearchResultSchema = z.infer<typeof userSearchResultSchema>;
