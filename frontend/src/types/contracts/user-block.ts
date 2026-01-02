/**
 * UserBlock Contract
 * Auto-generated from specification by generate-contracts agent
 *
 * Users blocking other users
 */

import { z } from 'zod';

// ============================================================================
// TypeScript Interfaces
// ============================================================================

/**
 * Users blocking other users
 */
export interface UserBlock {
  /** Unique identifier */
  id: string;

  /** User who is blocking */
  blockerId: string;

  /** User who is blocked */
  blockedId: string;

  /** Block creation timestamp */
  createdAt: Date;
}

/**
 * UserBlock data for creation
 */
export interface CreateUserBlockInput {
  blockerId: string;
  blockedId: string;
}

/**
 * UserBlock list query parameters
 */
export interface UserBlockListQuery {
  blockerId?: string;
}

// ============================================================================
// Zod Validation Schemas
// ============================================================================

/**
 * Full UserBlock schema
 */
export const userBlockSchema = z
  .object({
    id: z.string().uuid(),
    blockerId: z.string().uuid(),
    blockedId: z.string().uuid(),
    createdAt: z.date(),
  })
  .refine((data) => data.blockerId !== data.blockedId, {
    message: 'blockerId cannot equal blockedId',
  });

/**
 * Create UserBlock validation schema
 */
export const createUserBlockSchema = z
  .object({
    blockerId: z.string().uuid(),
    blockedId: z.string().uuid(),
  })
  .refine((data) => data.blockerId !== data.blockedId, {
    message: 'blockerId cannot equal blockedId',
  });

/**
 * UserBlock list query parameters schema
 */
export const userBlockListQuerySchema = z.object({
  blockerId: z.string().uuid().optional(),
});

// ============================================================================
// Type Inference
// ============================================================================

export type UserBlockSchema = z.infer<typeof userBlockSchema>;
export type CreateUserBlockSchema = z.infer<typeof createUserBlockSchema>;
export type UserBlockListQuerySchema = z.infer<typeof userBlockListQuerySchema>;

// ============================================================================
// Validation Helpers
// ============================================================================

export class UserBlockValidator {
  /**
   * Validate a full user block object
   */
  static validate(data: unknown): UserBlock {
    return userBlockSchema.parse(data) as UserBlock;
  }

  /**
   * Validate user block creation input
   */
  static validateCreate(data: unknown): CreateUserBlockInput {
    return createUserBlockSchema.parse(data) as CreateUserBlockInput;
  }

  /**
   * Safe validation
   */
  static safeValidate(data: unknown) {
    return userBlockSchema.safeParse(data);
  }

  /**
   * Safe validation for create
   */
  static safeValidateCreate(data: unknown) {
    return createUserBlockSchema.safeParse(data);
  }
}
