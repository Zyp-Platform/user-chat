/**
 * SkeletonMessage Component
 * Loading skeleton for message bubbles
 */

interface SkeletonMessageProps {
  isOwn?: boolean;
  // React key - required for proper JSX typing with React 19
  key?: string | number;
}

export function SkeletonMessage({ isOwn = false }: SkeletonMessageProps) {
  return (
    <div className={`flex gap-2 ${isOwn ? 'flex-row-reverse' : ''} animate-pulse`}>
      {/* Avatar skeleton (only for received messages) */}
      {!isOwn && <div className="h-8 w-8 rounded-full bg-muted flex-shrink-0" />}

      {/* Message bubble skeleton */}
      <div className={`flex flex-col ${isOwn ? 'items-end' : 'items-start'} max-w-[70%]`}>
        <div
          className={`rounded-2xl px-4 py-2 ${
            isOwn ? 'bg-primary/20 rounded-br-sm' : 'bg-muted rounded-bl-sm'
          } h-12 w-48`}
        />
        <div className="h-3 w-16 bg-muted rounded mt-1" />
      </div>
    </div>
  );
}

export function SkeletonMessageList({ count = 5 }: { count?: number }) {
  return (
    <div className="space-y-4">
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonMessage key={i} isOwn={i % 3 === 0} />
      ))}
    </div>
  );
}
