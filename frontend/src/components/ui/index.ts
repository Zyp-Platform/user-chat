/**
 * User-Chat UI Components Barrel Export
 *
 * Re-exports all UI components from:
 * 1. Canonical @zyp/ui-components (standard components)
 * 2. Local custom components (LoadingSpinner, ErrorMessage, EmptyState)
 *
 * All canonical components use compact density by default (nfl-games style).
 * Override with density="standard" or density="spacious" on individual components.
 */

// Basic UI components (from @zyp/shell-ui)
export {
  Badge,
  Button,
  type ButtonProps,
  Input,
} from '@zyp/ui-core';

// Radix UI components (from @zyp/ui)
export {
  Avatar,
  AvatarFallback,
  AvatarImage,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@zyp/ui-core';


// Local domain-specific wrappers (not in canonical library)
export {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from './dialog';

export {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from './dropdown-menu';

export { Tabs, TabsContent, TabsList, TabsTrigger } from './tabs';

export {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  type CardProps,
} from './card';

// Custom components specific to user-chat domain
export { LoadingSpinner, type LoadingSpinnerProps } from './LoadingSpinner';
export { ErrorMessage, type ErrorMessageProps } from './ErrorMessage';
export { EmptyState, type EmptyStateProps } from './EmptyState';

// Skeleton/loading components
export { SkeletonMessage } from './SkeletonMessage';
export { SkeletonConversation } from './SkeletonConversation';

// Form components
export { Textarea } from './textarea';
export type { TextareaProps } from './textarea';
