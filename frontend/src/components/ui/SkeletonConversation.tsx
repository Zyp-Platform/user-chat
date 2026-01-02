/**
 * SkeletonConversation Component
 * Loading skeleton for conversation list items
 */

export function SkeletonConversation() {
  return (
    <div className="flex items-center gap-3 p-4 border-b animate-pulse">
      {/* Avatar skeleton */}
      <div className="h-14 w-14 rounded-full bg-muted flex-shrink-0" />

      {/* Content skeleton */}
      <div className="flex-1 min-w-0 space-y-2">
        <div className="flex items-center justify-between">
          <div className="h-4 w-32 bg-muted rounded" />
          <div className="h-3 w-12 bg-muted rounded" />
        </div>
        <div className="h-3 w-full max-w-xs bg-muted rounded" />
      </div>

      {/* Badge skeleton */}
      <div className="h-5 w-5 rounded-full bg-muted flex-shrink-0" />
    </div>
  );
}

export function SkeletonConversationList({ count = 5 }: { count?: number }) {
  return (
    <>
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonConversation key={i} />
      ))}
    </>
  );
}
