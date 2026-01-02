/**
 * Module Type Declarations
 *
 * Provides type declarations for external modules when their types
 * are not available (e.g., during standalone type-checking without node_modules).
 */

// react-swipeable types (fallback when package not installed)
declare module 'react-swipeable' {
  import { RefCallback } from 'react';

  export interface SwipeableHandlers {
    ref: RefCallback<HTMLElement>;
    onMouseDown?: (event: React.MouseEvent) => void;
  }

  export interface SwipeEventData {
    event: Event;
    deltaX: number;
    deltaY: number;
    absX: number;
    absY: number;
    velocity: number;
    dir: 'Left' | 'Right' | 'Up' | 'Down';
  }

  export interface SwipeableProps {
    onSwipedLeft?: (eventData: SwipeEventData) => void;
    onSwipedRight?: (eventData: SwipeEventData) => void;
    onSwipedUp?: (eventData: SwipeEventData) => void;
    onSwipedDown?: (eventData: SwipeEventData) => void;
    onSwiping?: (eventData: SwipeEventData) => void;
    onSwiped?: (eventData: SwipeEventData) => void;
    delta?: number;
    preventScrollOnSwipe?: boolean;
    trackTouch?: boolean;
    trackMouse?: boolean;
    swipeDuration?: number;
  }

  export function useSwipeable(options: SwipeableProps): SwipeableHandlers;
}

// @zyp/spa-contract fallback types (when package is not installed)
declare module '@zyp/spa-contract' {
  import type { ComponentType } from 'react';

  export interface UserRole {
    name: string;
    id?: string;
  }

  export interface DashboardUser {
    id: string;
    firstName: string;
    lastName: string;
    displayName: string;
    email?: string;
    avatarUrl?: string;
    role: UserRole;
  }

  export type ThemeMode = 'light' | 'dark' | 'system';

  export interface CommunityTheme {
    primaryColor: string;
    secondaryColor: string;
    logoUrl?: string;
    faviconUrl?: string;
  }

  export interface DashboardProps {
    user: DashboardUser | null;
    onNavigate: (path: string) => void;
    theme: ThemeMode;
    communityId?: string;
    communityTheme?: CommunityTheme;
  }

  export type DashboardComponent = ComponentType<DashboardProps>;

  export interface SPAModule {
    default: DashboardComponent;
  }
}

// @zyp/api-client fallback types
declare module '@zyp/api-client' {
  export interface ApiResponse<T> {
    success: boolean;
    data?: T;
    message?: string; // Backward compat - some code uses this
    error?: {
      code: string;
      message: string;
      details?: unknown;
    };
  }

  export interface ApiClientOptions {
    getBaseUrl: () => string;
    getAuthToken?: () => string | null;
    onUnauthorized?: () => void;
    retries?: number;
  }

  export interface ApiClient {
    get<T>(path: string, options?: { headers?: HeadersInit; token?: string; retries?: number }): Promise<ApiResponse<T>>;
    post<T>(path: string, body?: unknown, options?: { headers?: HeadersInit; token?: string; retries?: number }): Promise<ApiResponse<T>>;
    put<T>(path: string, body?: unknown, options?: { headers?: HeadersInit; token?: string; retries?: number }): Promise<ApiResponse<T>>;
    patch<T>(path: string, body?: unknown, options?: { headers?: HeadersInit; token?: string; retries?: number }): Promise<ApiResponse<T>>;
    delete<T>(path: string, options?: { headers?: HeadersInit; token?: string; retries?: number }): Promise<ApiResponse<T>>;
  }

  export function createApiClient(options: ApiClientOptions): ApiClient;
}

// @zyp/auth-store fallback types
declare module '@zyp/auth-store' {
  export interface UserSettings {
    theme?: 'light' | 'dark' | 'system';
    notifications?: boolean;
    language?: string;
    [key: string]: unknown;
  }

  export interface AuthState {
    user: {
      id: string;
      firstName: string;
      lastName: string;
      email: string;
      role: { name: string };
      settings?: UserSettings;
    } | null;
    accessToken: string | null;
    isAuthenticated: boolean;
    isLoading: boolean;
  }

  export interface AuthActions {
    setUser: (user: AuthState['user']) => void;
    setAccessToken: (token: string) => void;
    logout: () => void;
    initialize: () => Promise<void>;
  }

  export type AuthStore = AuthState & AuthActions;

  export function useAuthStore(): AuthStore;
  export function useAuthStore<T>(selector: (state: AuthStore) => T): T;
}

// @zyp/ui-core fallback types - comprehensive exports
declare module '@zyp/ui-core' {
  import type { ComponentProps, FC, ReactNode, ComponentPropsWithoutRef, ElementRef } from 'react';
  import * as React from 'react';

  // Utility
  export function cn(...inputs: (string | undefined | null | boolean)[]): string;

  // Button
  export interface ButtonProps extends ComponentProps<'button'> {
    variant?: 'default' | 'destructive' | 'outline' | 'secondary' | 'ghost' | 'link';
    size?: 'default' | 'sm' | 'lg' | 'icon';
  }
  export const Button: FC<ButtonProps>;

  // Input
  export interface InputProps extends ComponentProps<'input'> {}
  export const Input: FC<InputProps>;

  // Badge
  export interface BadgeProps extends ComponentProps<'div'> {
    variant?: 'default' | 'secondary' | 'destructive' | 'outline';
  }
  export const Badge: FC<BadgeProps>;

  // Card
  export interface CardProps extends ComponentProps<'div'> {}
  export const Card: FC<CardProps>;
  export const CardHeader: FC<ComponentProps<'div'>>;
  export const CardTitle: FC<ComponentProps<'h3'>>;
  export const CardDescription: FC<ComponentProps<'p'>>;
  export const CardContent: FC<ComponentProps<'div'>>;
  export const CardFooter: FC<ComponentProps<'div'>>;

  // Avatar
  export const Avatar: FC<ComponentProps<'span'>>;
  export const AvatarImage: FC<ComponentProps<'img'>>;
  export const AvatarFallback: FC<ComponentProps<'span'>>;

  // Label
  export const Label: FC<ComponentProps<'label'>>;

  // Select
  export const Select: FC<{ children?: ReactNode; value?: string; onValueChange?: (value: string) => void }>;
  export const SelectTrigger: FC<ComponentProps<'button'>>;
  export const SelectValue: FC<{ placeholder?: string }>;
  export const SelectContent: FC<ComponentProps<'div'>>;
  export const SelectItem: FC<ComponentProps<'div'> & { value: string }>;

  // Dialog
  export const Dialog: FC<{ children?: ReactNode; open?: boolean; onOpenChange?: (open: boolean) => void }>;
  export const DialogPortal: FC<{ children?: ReactNode }>;
  export const DialogOverlay: FC<ComponentProps<'div'>>;
  export const DialogClose: FC<ComponentProps<'button'>>;
  export const DialogTrigger: FC<ComponentProps<'button'>>;
  export const DialogContent: FC<ComponentProps<'div'>>;
  export const DialogHeader: FC<ComponentProps<'div'>>;
  export const DialogFooter: FC<ComponentProps<'div'>>;
  export const DialogTitle: FC<ComponentProps<'h2'>>;
  export const DialogDescription: FC<ComponentProps<'p'>>;

  // DropdownMenu - permissive types for Radix UI compatibility
  export const DropdownMenu: FC<{ children?: ReactNode; [key: string]: unknown }>;
  export const DropdownMenuTrigger: FC<ComponentProps<'button'> & { asChild?: boolean; [key: string]: unknown }>;
  export const DropdownMenuContent: FC<ComponentProps<'div'> & { align?: string; side?: string; sideOffset?: number; [key: string]: unknown }>;
  export const DropdownMenuItem: FC<ComponentProps<'div'> & { [key: string]: unknown }>;
  export const DropdownMenuCheckboxItem: FC<ComponentProps<'div'> & { checked?: boolean; [key: string]: unknown }>;
  export const DropdownMenuRadioItem: FC<ComponentProps<'div'> & { value: string; [key: string]: unknown }>;
  export const DropdownMenuLabel: FC<ComponentProps<'div'> & { [key: string]: unknown }>;
  export const DropdownMenuSeparator: FC<ComponentProps<'div'> & { [key: string]: unknown }>;
  export const DropdownMenuShortcut: FC<ComponentProps<'span'> & { [key: string]: unknown }>;
  export const DropdownMenuGroup: FC<ComponentProps<'div'> & { [key: string]: unknown }>;
  export const DropdownMenuPortal: FC<{ children?: ReactNode; [key: string]: unknown }>;
  export const DropdownMenuSub: FC<{ children?: ReactNode; [key: string]: unknown }>;
  export const DropdownMenuSubContent: FC<ComponentProps<'div'> & { [key: string]: unknown }>;
  export const DropdownMenuSubTrigger: FC<ComponentProps<'div'> & { [key: string]: unknown }>;
  export const DropdownMenuRadioGroup: FC<{ value?: string; onValueChange?: (value: string) => void; children?: ReactNode; [key: string]: unknown }>;

  // Tabs
  export const Tabs: FC<{ children?: ReactNode; value?: string; defaultValue?: string; onValueChange?: (value: string) => void }>;
  export const TabsList: FC<ComponentProps<'div'>>;
  export const TabsTrigger: FC<ComponentProps<'button'> & { value: string }>;
  export const TabsContent: FC<ComponentProps<'div'> & { value: string }>;

  // LoadingSpinner - permissive for backward compat
  export interface LoadingSpinnerProps {
    size?: 'sm' | 'md' | 'lg';
    message?: string;
    className?: string;
    [key: string]: unknown;
  }
  export const LoadingSpinner: FC<LoadingSpinnerProps>;

  // ErrorMessage - permissive for backward compat
  export interface ErrorMessageProps {
    message?: string;
    onRetry?: () => void;
    retry?: () => void; // Alias for onRetry
    className?: string;
    [key: string]: unknown;
  }
  export const ErrorMessage: FC<ErrorMessageProps>;
}

// @zyp/e2e-test-utils fallback types
declare module '@zyp/e2e-test-utils' {
  import type { Page } from '@playwright/test';

  export interface TestUser {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    role: string;
  }

  export const TEST_USERS: {
    admin: TestUser;
    member: TestUser;
    multiCommunity: TestUser;
  };

  export const TEST_COMMUNITIES: {
    primary: { id: string; name: string };
    secondary: { id: string; name: string };
  };

  export function setupAuthState(
    page: Page,
    user: TestUser,
    options?: { communityId?: string; role?: string }
  ): Promise<void>;
}

// @zyp/zod-schemas fallback types
declare module '@zyp/zod-schemas';
