/**
 * MessageBubble Component
 * Enhanced message display with reactions, read receipts, long-press, and reply UI
 */

'use client';

import { useState, useRef, useEffect } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui';
import { formatTimeOnly, formatFullTimestamp } from '@/lib/utils/time';
import { getInitials } from '@/lib/utils';
import { extractMessageText } from '@/lib/utils/messages';
import { Message } from '@/lib/contracts';
import { Check, CheckCheck, Reply, Trash2, Link as LinkIcon } from 'lucide-react';

interface MessageBubbleProps {
  message: Message;
  isOwn: boolean;
  showAvatar?: boolean;
  onReact?: (emoji: string) => void;
  onReply?: (message: Message) => void;
  replyToMessage?: Message | null;
  // React key - required for proper JSX typing with React 19
  key?: string | number;
}

export function MessageBubble({
  message,
  isOwn,
  showAvatar = true,
  onReact,
  replyToMessage,
}: MessageBubbleProps) {
  // onReply can be used in future implementation
  const [showFullTime, setShowFullTime] = useState(false);
  const [showReactionMenu, setShowReactionMenu] = useState(false);
  const messageText = extractMessageText(message.content);
  const longPressTimer = useRef<NodeJS.Timeout | null>(null);
  const touchStartTime = useRef<number>(0);

  // Detect if message is deleted
  const isDeleted = message.deleted === true;

  // Extract URLs from message for link preview
  const urlRegex = /(https?:\/\/[^\s]+)/g;
  const urls = messageText.match(urlRegex) || [];
  const hasLinks = urls.length > 0;

  // Group reactions by emoji
  const reactionGroups = (message.reactions || []).reduce(
    (acc, reaction) => {
      if (!acc[reaction.emoji]) {
        acc[reaction.emoji] = [];
      }
      acc[reaction.emoji].push(reaction);
      return acc;
    },
    {} as Record<string, NonNullable<typeof message.reactions>>
  );

  // Long-press handlers
  const handleTouchStart = () => {
    touchStartTime.current = Date.now();
    longPressTimer.current = setTimeout(() => {
      setShowReactionMenu(true);
    }, 500); // 500ms long press
  };

  const handleTouchEnd = () => {
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current);
    }
    // If it was a quick tap (< 200ms), close menu if open
    if (Date.now() - touchStartTime.current < 200 && showReactionMenu) {
      setShowReactionMenu(false);
    }
  };

  const handleReactionClick = (emoji: string) => {
    onReact?.(emoji);
    setShowReactionMenu(false);
  };

  useEffect(() => {
    return () => {
      if (longPressTimer.current) {
        clearTimeout(longPressTimer.current);
      }
    };
  }, []);

  // Read receipt icons
  const getReadReceiptIcon = () => {
    if (message.readAt) {
      return <CheckCheck className="h-3 w-3 text-blue-500" aria-label="Read" />;
    }
    if (message.deliveredAt) {
      return <CheckCheck className="h-3 w-3" aria-label="Delivered" />;
    }
    return <Check className="h-3 w-3" aria-label="Sent" />;
  };

  return (
    <div className={`flex gap-2 ${isOwn ? 'flex-row-reverse' : ''} group relative`}>
      {/* Avatar */}
      {showAvatar && !isOwn && (
        <Avatar className="h-8 w-8 flex-shrink-0">
          <AvatarImage src={message.sender?.avatarUrl || undefined} />
          <AvatarFallback className="text-xs">
            {message.sender?.displayName
              ? getInitials(
                  message.sender.displayName.split(' ')[0],
                  message.sender.displayName.split(' ')[1] || ''
                )
              : 'U'}
          </AvatarFallback>
        </Avatar>
      )}

      {/* Message Content */}
      <div className={`flex flex-col ${isOwn ? 'items-end' : 'items-start'} max-w-[70%]`}>
        {/* Reply indicator */}
        {replyToMessage && (
          <div className="flex items-center gap-1 text-xs text-muted-foreground mb-1 px-2">
            <Reply className="h-3 w-3" />
            <span>Replying to {replyToMessage.sender?.displayName || 'message'}</span>
          </div>
        )}

        {/* Message Bubble */}
        <div
          className={`rounded-2xl px-4 py-2 min-h-[48px] flex items-center ${
            isDeleted
              ? 'bg-muted/50 italic text-muted-foreground'
              : isOwn
                ? 'bg-primary text-primary-foreground rounded-br-sm'
                : 'bg-muted rounded-bl-sm'
          }`}
          onMouseEnter={() => setShowFullTime(true)}
          onMouseLeave={() => setShowFullTime(false)}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          role="article"
          aria-label={`Message from ${message.sender?.displayName || 'user'}`}
        >
          {isDeleted ? (
            <p className="text-sm flex items-center gap-2">
              <Trash2 className="h-3 w-3" />
              This message was deleted
            </p>
          ) : (
            <p className="text-sm whitespace-pre-wrap break-words">{messageText}</p>
          )}
        </div>

        {/* Link Preview */}
        {hasLinks && !isDeleted && urls.length > 0 && urls[0] && (
          <div className="mt-2 p-2 bg-muted/50 rounded-lg border border-muted text-xs max-w-full">
            <div className="flex items-center gap-1 text-muted-foreground mb-1">
              <LinkIcon className="h-3 w-3" />
              <span>Link Preview</span>
            </div>
            <a
              href={urls[0]}
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline truncate block"
            >
              {urls[0].substring(0, 50)}...
            </a>
          </div>
        )}

        {/* Reaction Menu (shown on long-press) */}
        {showReactionMenu && !isDeleted && (
          <div className="absolute z-10 bg-background border rounded-full shadow-lg px-2 py-1 flex gap-2 -top-10">
            {['👍', '❤️', '😂', '😮', '😢', '🙏'].map((emoji) => (
              <button
                key={emoji}
                onClick={() => handleReactionClick(emoji)}
                className="text-xl hover:scale-125 transition-transform p-1"
                aria-label={`React with ${emoji}`}
              >
                {emoji}
              </button>
            ))}
          </div>
        )}

        {/* Reactions */}
        {Object.keys(reactionGroups).length > 0 && (
          <div className="flex gap-1 mt-1 flex-wrap">
            {Object.entries(reactionGroups)
              .slice(0, 3)
              .map(([emoji, reactions]) => (
                <button
                  key={emoji}
                  className="flex items-center gap-1 bg-background border rounded-full px-2 py-0.5 text-xs hover:bg-muted transition-colors"
                  onClick={() => onReact?.(emoji)}
                >
                  <span>{emoji}</span>
                  <span className="text-muted-foreground">{reactions?.length || 0}</span>
                </button>
              ))}
          </div>
        )}

        {/* Timestamp and Read Receipt */}
        <div className="flex items-center gap-1 mt-1 text-xs text-muted-foreground">
          <span title={formatFullTimestamp(message.sentAt)}>
            {showFullTime ? formatFullTimestamp(message.sentAt) : formatTimeOnly(message.sentAt)}
          </span>
          {isOwn && <span className="ml-1">{getReadReceiptIcon()}</span>}
          {message.edited && <span className="ml-1">(edited)</span>}
        </div>
      </div>
    </div>
  );
}
