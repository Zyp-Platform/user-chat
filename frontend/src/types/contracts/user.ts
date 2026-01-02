/**
 * User Contract
 * Auto-generated from specification by generate-contracts agent
 *
 * Core user entity with authentication, profile, and status information
 */

import { z } from 'zod';

// ============================================================================
// TypeScript Interfaces
// ============================================================================

/**
 * Core user entity with authentication, profile, and status information
 */
export interface User {
  /** Unique user identifier */
  id: string;

  /** User phone number in E.164 format (+1XXXXXXXXXX) */
  phoneNumber: string;

  /** Bcrypt hashed password (10 rounds) - Never returned in API responses */
  passwordHash: string;

  /** User's first name */
  firstName: string;

  /** User's last name */
  lastName: string;

  /** Unique display name (@username style) */
  displayName: string;

  /** URL to user avatar image */
  avatarUrl?: string | null;

  /** User email address (optional) */
  email?: string | null;

  /** Account status */
  status: 'active' | 'inactive' | 'suspended';

  /** Account creation timestamp */
  createdAt: Date;

  /** Last update timestamp */
  updatedAt: Date;

  /** Last successful login timestamp */
  lastLogin?: Date | null;

  /** User settings */
  settings?: UserSettings;
}

/**
 * User data for creation (excludes generated fields)
 */
export interface CreateUserInput {
  phoneNumber: string;
  passwordHash: string;
  firstName: string;
  lastName: string;
  displayName: string;
  email?: string;
  avatarUrl?: string;
}

/**
 * User data for updates (all fields optional)
 */
export interface UpdateUserInput {
  firstName?: string;
  lastName?: string;
  displayName?: string;
  email?: string;
  avatarUrl?: string;
  status?: 'active' | 'inactive' | 'suspended';
}

/**
 * User data for read operations (excludes sensitive fields like passwordHash)
 */
export interface UserResponse {
  id: string;
  phoneNumber: string;
  firstName: string;
  lastName: string;
  displayName: string;
  email?: string | null;
  avatarUrl?: string | null;
  status: 'active' | 'inactive' | 'suspended';
  createdAt: Date;
  updatedAt: Date;
  lastLogin?: Date | null;
  settings?: UserSettings;
}

/**
 * User list item (subset for list views)
 */
export interface UserListItem {
  id: string;
  phoneNumber: string;
  firstName: string;
  lastName: string;
  displayName: string;
  avatarUrl?: string | null;
  status: 'active' | 'inactive' | 'suspended';
  createdAt: Date;
  lastLogin?: Date | null;
  settings?: UserSettings;
}

/**
 * User settings configuration
 */
export interface UserSettings {
  /** User role (admin or user) */
  role?: 'admin' | 'user';

  /** Theme preference */
  theme?: 'light' | 'dark' | 'system';

  /** Notification preferences */
  notifications?: {
    /** Enable message notifications */
    messages?: boolean;
    /** Enable system notifications */
    system?: boolean;
    /** Enable sound notifications */
    sound?: boolean;
  };

  /** Privacy settings */
  privacy?: {
    /** Show online status */
    showOnlineStatus?: boolean;
    /** Show last seen */
    showLastSeen?: boolean;
    /** Show read receipts */
    showReadReceipts?: boolean;
  };

  /** Chat preferences */
  chat?: {
    /** Send message on Enter key */
    sendOnEnter?: boolean;
    /** Show message previews */
    showPreviews?: boolean;
  };
}

// ============================================================================
// Zod Validation Schemas
// ============================================================================

/**
 * Phone number validation - E.164 format (+1XXXXXXXXXX)
 */
export const phoneNumberSchema = z
  .string()
  .regex(/^\+1[0-9]{10}$/, 'Phone number must be in E.164 format (+1XXXXXXXXXX)');

/**
 * Display name validation - lowercase alphanumeric with underscore, 3-30 chars
 */
export const displayNameSchema = z
  .string()
  .min(3, 'Display name must be at least 3 characters')
  .max(30, 'Display name must not exceed 30 characters')
  .regex(/^[a-z0-9_]{3,30}$/, 'Display name must be lowercase alphanumeric with underscore only');

/**
 * User settings validation schema
 */
export const userSettingsSchema = z
  .object({
    role: z.enum(['admin', 'user']).optional(),
    theme: z.enum(['light', 'dark', 'system']).optional(),
    notifications: z
      .object({
        messages: z.boolean().optional(),
        system: z.boolean().optional(),
        sound: z.boolean().optional(),
      })
      .optional(),
    privacy: z
      .object({
        showOnlineStatus: z.boolean().optional(),
        showLastSeen: z.boolean().optional(),
        showReadReceipts: z.boolean().optional(),
      })
      .optional(),
    chat: z
      .object({
        sendOnEnter: z.boolean().optional(),
        showPreviews: z.boolean().optional(),
      })
      .optional(),
  })
  .optional();

/**
 * Full User schema (all fields)
 */
export const userSchema = z.object({
  id: z.string().uuid(),
  phoneNumber: phoneNumberSchema,
  passwordHash: z.string(),
  firstName: z.string().min(2).max(50),
  lastName: z.string().min(2).max(50),
  displayName: displayNameSchema,
  avatarUrl: z.string().max(500).nullable().optional(),
  email: z.string().email().max(255).nullable().optional(),
  status: z.enum(['active', 'inactive', 'suspended']),
  settings: userSettingsSchema,
  createdAt: z.date(),
  updatedAt: z.date(),
  lastLogin: z.date().nullable().optional(),
});

/**
 * Create User validation schema
 */
export const createUserSchema = z.object({
  phoneNumber: phoneNumberSchema,
  passwordHash: z.string(),
  firstName: z.string().min(2).max(50),
  lastName: z.string().min(2).max(50),
  displayName: displayNameSchema,
  email: z.string().email().max(255).optional(),
  avatarUrl: z.string().max(500).optional(),
});

/**
 * Update User validation schema
 */
export const updateUserSchema = z.object({
  firstName: z.string().min(2).max(50).optional(),
  lastName: z.string().min(2).max(50).optional(),
  displayName: displayNameSchema.optional(),
  email: z.string().email().max(255).optional(),
  avatarUrl: z.string().max(500).optional(),
  status: z.enum(['active', 'inactive', 'suspended']).optional(),
});

/**
 * User response schema (excludes passwordHash)
 */
export const userResponseSchema = z.object({
  id: z.string().uuid(),
  phoneNumber: phoneNumberSchema,
  firstName: z.string(),
  lastName: z.string(),
  displayName: z.string(),
  email: z.string().nullable().optional(),
  avatarUrl: z.string().nullable().optional(),
  status: z.enum(['active', 'inactive', 'suspended']),
  settings: userSettingsSchema,
  createdAt: z.date(),
  updatedAt: z.date(),
  lastLogin: z.date().nullable().optional(),
});

/**
 * User list query parameters
 */
export const userListQuerySchema = z.object({
  page: z.number().int().positive().optional(),
  pageSize: z.number().int().positive().max(100).optional(),
  search: z.string().optional(),
  status: z.enum(['active', 'inactive', 'suspended']).optional(),
  sortBy: z.enum(['createdAt', 'lastLogin', 'lastName']).optional(),
  sortOrder: z.enum(['asc', 'desc']).optional(),
});

// ============================================================================
// Type Inference (derive types from schemas)
// ============================================================================

export type UserSchema = z.infer<typeof userSchema>;
export type CreateUserSchema = z.infer<typeof createUserSchema>;
export type UpdateUserSchema = z.infer<typeof updateUserSchema>;
export type UserResponseSchema = z.infer<typeof userResponseSchema>;
export type UserListQuery = z.infer<typeof userListQuerySchema>;

// ============================================================================
// Validation Helpers
// ============================================================================

export class UserValidator {
  /**
   * Validate a full user object
   */
  static validate(data: unknown): User {
    return userSchema.parse(data) as User;
  }

  /**
   * Validate user creation input
   */
  static validateCreate(data: unknown): CreateUserInput {
    return createUserSchema.parse(data) as CreateUserInput;
  }

  /**
   * Validate user update input
   */
  static validateUpdate(data: unknown): UpdateUserInput {
    return updateUserSchema.parse(data) as UpdateUserInput;
  }

  /**
   * Validate user response data
   */
  static validateResponse(data: unknown): UserResponse {
    return userResponseSchema.parse(data) as UserResponse;
  }

  /**
   * Safe validation (returns success/error result)
   */
  static safeValidate(data: unknown) {
    return userSchema.safeParse(data);
  }

  /**
   * Safe validation for create
   */
  static safeValidateCreate(data: unknown) {
    return createUserSchema.safeParse(data);
  }

  /**
   * Safe validation for update
   */
  static safeValidateUpdate(data: unknown) {
    return updateUserSchema.safeParse(data);
  }
}
