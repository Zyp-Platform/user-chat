/**
 * Conversations List Page
 * User Chat - Messaging Inbox
 */

import { useState, useEffect } from 'react';
import { useNavigation } from '@/lib/hooks/useNavigation';
import {
  Button,
  Card,
  CardContent,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Input,
} from '@/components/ui';
import { useAuthStore } from '@zyp/auth-store';
import { SearchBar } from '@/components/conversations/SearchBar';
import { ConversationListItem } from '@/components/conversations/ConversationListItem';
import type {
  Conversation,
  ConversationListItem as ConversationListItemType,
  UserListItem,
} from '@/lib/contracts';
import { apiClient } from '@/lib/utils/api-client';

export interface ConversationsPageProps {
  /**
   * Callback fired when page needs to navigate
   * Used in shell mode (no Router context)
   */
  onNavigate?: (path: string) => void;
}

export default function ConversationsPage({ onNavigate }: ConversationsPageProps = {}) {
  const { navigate } = useNavigation(onNavigate);
  const user = useAuthStore((state) => state.user);
  const [conversations, setConversations] = useState<ConversationListItemType[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [showNewConversationDialog, setShowNewConversationDialog] = useState(false);
  const [users, setUsers] = useState<UserListItem[]>([]);
  const [selectedUser, setSelectedUser] = useState<string | null>(null);
  const [conversationName, setConversationName] = useState('');
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [blockedUserIds, setBlockedUserIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    fetchConversations();
    fetchBlockedUsers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Refresh blocked users when page becomes visible (navigating back from conversation)
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (!document.hidden) {
        fetchBlockedUsers();
      }
    };

    const handleFocus = () => {
      fetchBlockedUsers();
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('focus', handleFocus);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('focus', handleFocus);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  const fetchBlockedUsers = async () => {
    if (!user?.id) return;

    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const result = await apiClient.get<any>(`/user-blocks?blockerId=${user.id}`);

      if (result.success) {
        const blocks = Array.isArray(result.data) ? result.data : result.data.items || [];
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const blockedIds = new Set<string>(blocks.map((block: any) => block.blockedId as string));
        setBlockedUserIds(blockedIds);
      }
    } catch (err) {
      console.error('Failed to fetch blocked users:', err);
    }
  };

  const fetchConversations = async () => {
    try {
      const result = await apiClient.get<ConversationListItemType[]>('/conversations');

      if (result.success) {
        setConversations(result.data || []);
      } else {
        setError(result.message || 'Failed to load conversations');
      }
    } catch {
      setError('An error occurred while loading conversations');
    } finally {
      setLoading(false);
    }
  };

  // Helper function to get display name for a conversation
  const getConversationDisplayName = (conv: Conversation) => {
    if (conv.type === 'group' || conv.name) {
      return conv.name || 'Untitled Conversation';
    }

    // For direct conversations without a name, show the other participant's name
    if (conv.type === 'direct' && conv.participants) {
      const otherParticipant = conv.participants.find((p) => p.user?.id !== user?.id);
      if (otherParticipant?.user?.displayName) {
        return otherParticipant.user.displayName;
      }
    }

    return 'Direct Conversation';
  };

  // Helper to check if conversation is with a blocked user
  const isConversationBlocked = (conv: Conversation) => {
    if (conv.type !== 'direct') return false;

    const otherParticipant = conv.participants?.find((p) => p.user?.id !== user?.id);
    if (!otherParticipant?.user?.id) return false;

    return blockedUserIds.has(otherParticipant.user.id);
  };

  const filteredConversations = conversations.filter((conv) => {
    const displayName = getConversationDisplayName(conv);
    return displayName.toLowerCase().includes(searchTerm.toLowerCase());
  });

  const fetchUsers = async () => {
    setLoadingUsers(true);
    try {
      const result = await apiClient.get<UserListItem[]>('/users');

      if (result.success) {
        const allUsers = result.data || [];
        const otherUsers = allUsers.filter((u: UserListItem) => u.id !== user?.id);
        setUsers(otherUsers);
      }
    } catch (err) {
      console.error('Failed to fetch users:', err);
    } finally {
      setLoadingUsers(false);
    }
  };

  const handleOpenNewConversation = () => {
    setShowNewConversationDialog(true);
    fetchUsers();
  };

  const handleCreateConversation = async () => {
    if (!user || !selectedUser) return;

    try {
      const result = await apiClient.post<{ id: string }>('/conversations', {
        name: conversationName || undefined,
        type: 'direct',
        createdBy: user.id,
        participantIds: [user.id, selectedUser],
      });

      if (result.success) {
        setShowNewConversationDialog(false);
        setSelectedUser(null);
        setConversationName('');
        if (navigate) navigate(`/conversations/${result.data.id}`);
      } else {
        setError(result.message || 'Failed to create conversation');
      }
    } catch {
      setError('An error occurred while creating conversation');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 pt-16 pb-20">
      <div className="container mx-auto p-6">
        <div className="mb-6">
          <h1 className="text-3xl font-bold mb-4">Conversations</h1>

          {/* Search and New Conversation on same line */}
          <div className="flex gap-3 items-center">
            <div className="flex-1">
              <SearchBar
                value={searchTerm}
                onChange={setSearchTerm}
                onClear={() => setSearchTerm('')}
                placeholder="Search conversations or users..."
              />
            </div>
            <Button onClick={handleOpenNewConversation} className="flex-shrink-0">
              New Conversation
            </Button>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">Loading conversations...</p>
          </div>
        ) : error ? (
          <Card>
            <CardContent className="py-6">
              <p className="text-red-600 text-center">{error}</p>
            </CardContent>
          </Card>
        ) : filteredConversations.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <p className="text-muted-foreground mb-4">No conversations found</p>
              <Button onClick={handleOpenNewConversation}>Start a Conversation</Button>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <div className="divide-y">
              {filteredConversations.map((conversation) => (
                <ConversationListItem
                  key={conversation.id}
                  conversation={conversation}
                  currentUserId={user?.id || ''}
                  isBlocked={isConversationBlocked(conversation)}
                />
              ))}
            </div>
          </Card>
        )}
      </div>

      {/* New Conversation Dialog */}
      <Dialog open={showNewConversationDialog} onOpenChange={setShowNewConversationDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>New Conversation</DialogTitle>
            <DialogDescription>Select a user to start a conversation with</DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Conversation Name (optional)</label>
              <Input
                placeholder="Enter conversation name..."
                value={conversationName}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  setConversationName(e.target.value)
                }
              />
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">Select User *</label>
              <div className="border rounded-md max-h-60 overflow-y-auto">
                {loadingUsers ? (
                  <p className="p-4 text-sm text-muted-foreground text-center">Loading users...</p>
                ) : users.length === 0 ? (
                  <p className="p-4 text-sm text-muted-foreground text-center">
                    No users available
                  </p>
                ) : (
                  users.map((userItem) => (
                    <div
                      key={userItem.id}
                      onClick={() => setSelectedUser(userItem.id)}
                      className={`p-3 cursor-pointer hover:bg-muted transition-colors ${
                        selectedUser === userItem.id ? 'bg-primary/10' : ''
                      }`}
                    >
                      <p className="font-medium">{userItem.displayName}</p>
                      <p className="text-sm text-muted-foreground">{userItem.phoneNumber}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setShowNewConversationDialog(false);
                setSelectedUser(null);
                setConversationName('');
              }}
            >
              Cancel
            </Button>
            <Button onClick={handleCreateConversation} disabled={!selectedUser}>
              Create Conversation
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
