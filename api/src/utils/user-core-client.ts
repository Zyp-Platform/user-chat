/**
 * User-Core API Client
 * HTTP client for cross-service communication with user-core
 */

import { fetch } from 'undici';
import { z } from 'zod';

const USER_CORE_URL = process.env.USER_CORE_API_URL || 'http://localhost:3001';

/**
 * User profile schema for runtime validation
 * Maps to User model in user-core database
 */
export const UserProfileSchema = z.object({
  id: z.string().uuid(),
  phoneNumber: z.string(),
  firstName: z.string(),
  lastName: z.string(),
  displayName: z.string(),
  email: z.string().email().nullable().optional(),
  avatarUrl: z.string().url().nullable().optional(),
  status: z.enum(['active', 'inactive', 'suspended']),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
  lastLogin: z.string().datetime().nullable().optional(),
});

/**
 * User profile type inferred from schema
 */
export type UserProfile = z.infer<typeof UserProfileSchema>;

/**
 * Get user profile from user-core
 */
export async function getUserProfile(userId: string, token: string): Promise<UserProfile> {
  const res = await fetch(`${USER_CORE_URL}/api/users/${userId}`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!res.ok) {
    throw new Error(`User not found: ${userId}`);
  }

  const data = await res.json();

  try {
    return UserProfileSchema.parse(data);
  } catch (error) {
    console.error('Invalid user profile response:', error);
    throw new Error(`Invalid user profile data for user ${userId}`);
  }
}

/**
 * Check if either user has blocked the other
 */
export async function checkUserBlock(
  userId1: string,
  userId2: string,
  token: string
): Promise<boolean> {
  try {
    // Check if userId1 blocked userId2
    const blocks = await fetch(
      `${USER_CORE_URL}/api/user-blocks?blockerId=${userId1}&blockedId=${userId2}`,
      { headers: { Authorization: `Bearer ${token}` } }
    ).then((r) => r.json());

    if (Array.isArray(blocks) && blocks.length > 0) {
      return true;
    }

    // Check if userId2 blocked userId1
    const reverseBlocks = await fetch(
      `${USER_CORE_URL}/api/user-blocks?blockerId=${userId2}&blockedId=${userId1}`,
      { headers: { Authorization: `Bearer ${token}` } }
    ).then((r) => r.json());

    return Array.isArray(reverseBlocks) && reverseBlocks.length > 0;
  } catch (error) {
    console.error('Error checking user block:', error);
    // If user-core is unavailable, allow the action (fail open)
    return false;
  }
}

/**
 * Get multiple users by IDs
 */
export async function getUsersByIds(userIds: string[], token: string): Promise<UserProfile[]> {
  if (userIds.length === 0) {
    return [];
  }

  const res = await fetch(`${USER_CORE_URL}/api/users?ids=${userIds.join(',')}`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!res.ok) {
    throw new Error('Failed to fetch users');
  }

  const data = await res.json();

  // Handle both array and paginated response formats
  const users = Array.isArray(data) ? data : (data as { data?: unknown })?.data || [];

  if (!Array.isArray(users)) {
    throw new Error('Invalid response format from user-core API');
  }

  try {
    return z.array(UserProfileSchema).parse(users);
  } catch (error) {
    console.error('Invalid user profiles response:', error);
    throw new Error('Invalid user profiles data');
  }
}

/**
 * Verify user exists and is active
 */
export async function verifyUser(userId: string, token: string): Promise<boolean> {
  try {
    const user = await getUserProfile(userId, token);
    return user && user.status === 'active';
  } catch {
    return false;
  }
}
