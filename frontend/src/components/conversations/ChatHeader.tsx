/**
 * ChatHeader Component
 * Header with back button, conversation info, and block/unblock menu
 */

import { useNavigate } from 'react-router-dom';
import { ArrowLeft, MoreVertical, Ban, UserCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { getInitials } from '@/lib/utils';

interface ChatHeaderProps {
  conversationName: string;
  conversationType: 'direct' | 'group';
  avatarUrl?: string | null;
  onBack?: () => void;
  onBlockUser?: () => void;
  onUnblockUser?: () => void;
  isUserBlocked?: boolean;
  showBlockOption?: boolean;
}

export function ChatHeader({
  conversationName,
  conversationType,
  avatarUrl,
  onBack,
  onBlockUser,
  onUnblockUser,
  isUserBlocked = false,
  showBlockOption = true,
}: ChatHeaderProps) {
  const navigate = useNavigate();

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else {
      navigate('/conversations');
    }
  };

  return (
    <div className="flex items-center gap-3 p-4 border-b bg-background">
      <Button variant="ghost" size="sm" onClick={handleBack} className="h-8 w-8 p-0">
        <ArrowLeft className="h-5 w-5" />
      </Button>

      <Avatar className="h-10 w-10">
        <AvatarImage src={avatarUrl || undefined} />
        <AvatarFallback>
          {getInitials(conversationName.split(' ')[0], conversationName.split(' ')[1] || '')}
        </AvatarFallback>
      </Avatar>

      <div className="flex-1">
        <h2 className="font-semibold">{conversationName}</h2>
        <p className="text-xs text-muted-foreground">
          {conversationType === 'group' ? 'Group' : isUserBlocked ? 'Blocked' : 'Active now'}
        </p>
      </div>

      {/* More Options Menu - Only show for direct conversations */}
      {conversationType === 'direct' && showBlockOption && (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
              <MoreVertical className="h-5 w-5" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {isUserBlocked ? (
              <DropdownMenuItem onClick={onUnblockUser}>
                <UserCheck className="h-4 w-4 mr-2" />
                Unblock User
              </DropdownMenuItem>
            ) : (
              <DropdownMenuItem onClick={onBlockUser} className="text-red-600">
                <Ban className="h-4 w-4 mr-2" />
                Block User
              </DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      )}
    </div>
  );
}
