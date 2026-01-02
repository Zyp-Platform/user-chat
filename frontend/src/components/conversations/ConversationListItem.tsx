/**
 * ConversationListItem Component
 * Instagram-style conversation list item with unread indicators, swipe gestures, and status badges
 */

import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useSwipeable } from 'react-swipeable';
import { Avatar, AvatarFallback, AvatarImage, Badge } from '@/components/ui';
import { Archive, BellOff, Pin } from 'lucide-react';
import { formatRelativeTime } from '@/lib/utils/time';
import { truncateMessage } from '@/lib/utils/messages';
import { getInitials } from '@/lib/utils';
import { ConversationListItem as ConversationListItemType } from '@/lib/contracts';

interface Participant {
  user: {
    id: string;
    displayName: string;
    avatarUrl?: string | null;
  };
}

interface ConversationListItemProps {
  conversation: ConversationListItemType;
  currentUserId: string;
  isBlocked?: boolean;
  isPinned?: boolean;
  isArchived?: boolean;
  isMuted?: boolean;
  onArchive?: () => void;
  onMute?: () => void;
  onPin?: () => void;
  // React key - required for proper JSX typing with React 19
  key?: string | number;
}

export function ConversationListItem({
  conversation,
  currentUserId,
  isBlocked = false,
  isPinned = false,
  isArchived = false,
  isMuted = false,
  onArchive,
  onMute,
}: ConversationListItemProps) {
  // onPin can be used in future implementation
  const [swipeAction, setSwipeAction] = useState<'archive' | 'mute' | null>(null);

  // Swipe handlers
  const handlers = useSwipeable({
    onSwipedLeft: () => {
      setSwipeAction('archive');
      setTimeout(() => {
        onArchive?.();
        setSwipeAction(null);
      }, 300);
    },
    onSwipedRight: () => {
      setSwipeAction('mute');
      setTimeout(() => {
        onMute?.();
        setSwipeAction(null);
      }, 300);
    },
    trackMouse: true,
    trackTouch: true,
  });

  // Get display name
  const getDisplayName = () => {
    if (conversation.type === 'group' || conversation.name) {
      return conversation.name || 'Group Chat';
    }

    // For direct conversations, show other participant's name
    if (conversation.type === 'direct' && conversation.participants) {
      const otherParticipant = conversation.participants.find(
        (p: Participant) => p.user?.id !== currentUserId
      );
      return otherParticipant?.user?.displayName || 'User';
    }

    return 'Conversation';
  };

  // Get avatar
  const getAvatar = () => {
    if (conversation.avatarUrl) {
      return conversation.avatarUrl;
    }

    // For direct conversations, use other participant's avatar
    if (conversation.type === 'direct' && conversation.participants) {
      const otherParticipant = conversation.participants.find(
        (p: Participant) => p.user?.id !== currentUserId
      );
      return otherParticipant?.user?.avatarUrl || null;
    }

    return null;
  };

  const displayName = getDisplayName();
  const avatarUrl = getAvatar();
  const hasUnread = (conversation.unreadCount || 0) > 0;

  // Last message preview
  const lastMessageText = conversation.lastMessage
    ? truncateMessage(conversation.lastMessage.content, 50)
    : 'No messages yet';

  // Last message timestamp
  const lastMessageTime = conversation.lastMessage
    ? formatRelativeTime(conversation.lastMessage.sentAt)
    : formatRelativeTime(conversation.createdAt);

  // Last reaction emoji (if any)
  const lastReaction = null; // TODO: Implement reactions

  return (
    <div className="relative overflow-hidden" {...handlers}>
      {/* Swipe action indicators */}
      {swipeAction === 'archive' && (
        <div className="absolute inset-0 bg-orange-500 flex items-center justify-end px-6 z-0">
          <Archive className="h-6 w-6 text-white" />
        </div>
      )}
      {swipeAction === 'mute' && (
        <div className="absolute inset-0 bg-blue-500 flex items-center justify-start px-6 z-0">
          <BellOff className="h-6 w-6 text-white" />
        </div>
      )}

      <Link to={`/conversations/${conversation.id}`}>
        <div
          className={`flex items-center gap-3 p-4 hover:bg-muted/50 transition-all cursor-pointer border-b min-h-[88px] bg-background relative z-10 ${
            isBlocked ? 'opacity-50' : ''
          } ${isArchived ? 'bg-muted/30' : ''} ${swipeAction ? 'transform translate-x-16' : ''}`}
        >
          {/* Avatar */}
          <Avatar className="h-14 w-14 flex-shrink-0">
            <AvatarImage src={avatarUrl || undefined} />
            <AvatarFallback className="text-base">
              {getInitials(displayName.split(' ')[0], displayName.split(' ')[1] || '')}
            </AvatarFallback>
          </Avatar>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between mb-1">
              <div className="flex items-center gap-2">
                <h3 className={`font-semibold truncate ${hasUnread ? 'text-primary' : ''}`}>
                  {displayName}
                </h3>
                {isPinned && <Pin className="h-3 w-3 text-primary" aria-label="Pinned" />}
                {isMuted && (
                  <BellOff className="h-3 w-3 text-muted-foreground" aria-label="Muted" />
                )}
                {isBlocked && (
                  <span className="text-xs px-2 py-0.5 rounded bg-red-100 text-red-700">
                    Blocked
                  </span>
                )}
                {isArchived && (
                  <span className="text-xs px-2 py-0.5 rounded bg-orange-100 text-orange-700">
                    Archived
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2 flex-shrink-0 ml-2">
                {lastReaction && <span className="text-sm">{lastReaction}</span>}
                <span
                  className={`text-xs ${hasUnread ? 'text-primary font-medium' : 'text-muted-foreground'}`}
                >
                  {lastMessageTime}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <p
                className={`text-sm truncate ${hasUnread ? 'font-medium text-foreground' : 'text-muted-foreground'}`}
              >
                {lastMessageText}
              </p>
              {hasUnread && !isBlocked && (
                <Badge
                  variant="default"
                  className="ml-2 h-5 min-w-5 rounded-full px-1.5 text-xs flex-shrink-0"
                >
                  {conversation.unreadCount}
                </Badge>
              )}
            </div>
          </div>

          {/* Unread indicator dot */}
          {hasUnread && !isBlocked && (
            <div
              className="h-3 w-3 rounded-full bg-primary flex-shrink-0"
              aria-label="Unread messages"
            />
          )}
        </div>
      </Link>
    </div>
  );
}
