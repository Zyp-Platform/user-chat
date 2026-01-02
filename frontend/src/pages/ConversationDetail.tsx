/**
 * Conversation Detail Page
 * User Chat - Message Thread View
 */

import { useState, useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui';
import { useAuthStore } from '@zyp/auth-store';
import { ChatHeader } from '@/components/conversations/ChatHeader';
import { MessageBubble } from '@/components/conversations/MessageBubble';
import { QuickReplyChips } from '@/components/conversations/QuickReplyChips';
import { MessageInputBar } from '@/components/conversations/MessageInputBar';
import type { Conversation, Message } from '@/lib/contracts';
import { apiClient } from '@/lib/utils/api-client';

export default function ConversationDetailPage() {
  const params = useParams();
  const conversationId = params.id as string;
  const user = useAuthStore((state) => state.user);
  const [conversation, setConversation] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [newMessage, setNewMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [isUserBlocked, setIsUserBlocked] = useState(false);
  const [otherUserId, setOtherUserId] = useState<string | null>(null);
  const [isOtherUserAdmin, setIsOtherUserAdmin] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const currentConversationIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (conversationId) {
      currentConversationIdRef.current = conversationId;

      // Reset state when conversation changes
      setIsOtherUserAdmin(false);
      setIsUserBlocked(false);
      setOtherUserId(null);
      setMessages([]);
      setLoading(true);

      fetchConversation();
      fetchMessages();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [conversationId]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const fetchConversation = async () => {
    try {
      const result = await apiClient.get<Conversation>(`/conversations/${conversationId}`);

      if (result.success) {
        setConversation(result.data);

        // Get other user ID for direct conversations
        if (result.data.type === 'direct' && result.data.participants) {
          const otherParticipant = result.data.participants.find((p: { user?: { id?: string } }) => p.user?.id !== user?.id);
          if (otherParticipant?.user?.id) {
            setOtherUserId(otherParticipant.user.id);
            checkBlockStatus(otherParticipant.user.id, conversationId);
            checkIfUserIsAdmin(otherParticipant.user.id, conversationId);
          }
        }
      } else {
        setError(result.message || 'Failed to load conversation');
      }
    } catch {
      setError('An error occurred while loading conversation');
    }
  };

  const checkBlockStatus = async (userId: string, forConversationId: string) => {
    if (!user?.id) return;

    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const result = await apiClient.get<any>(
        `/user-blocks?blockerId=${user.id}&blockedId=${userId}`
      );

      // Only update state if this response is for the current conversation
      if (currentConversationIdRef.current !== forConversationId) {
        return;
      }

      if (result.success) {
        const blocks = Array.isArray(result.data) ? result.data : result.data.items || [];
        const isBlocked = blocks.length > 0;
        setIsUserBlocked(isBlocked);
      }
    } catch (err) {
      console.error('Failed to check block status:', err);
    }
  };

  const checkIfUserIsAdmin = async (userId: string, forConversationId: string) => {
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const result = await apiClient.get<any>(`/users/${userId}`);

      // Only update state if this response is for the current conversation
      if (currentConversationIdRef.current !== forConversationId) {
        return;
      }

      if (result.success && result.data) {
        const userRole = result.data.settings?.role;
        const isAdmin = userRole === 'admin';
        setIsOtherUserAdmin(isAdmin);
      }
    } catch (err) {
      console.error('Failed to check user admin status:', err);
    }
  };

  const fetchMessages = async () => {
    try {
      const result = await apiClient.get<Message[]>(`/messages?conversationId=${conversationId}`);

      if (result.success) {
        setMessages(result.data || []);
      } else {
        setError(result.message || 'Failed to load messages');
      }
    } catch {
      setError('An error occurred while loading messages');
    } finally {
      setLoading(false);
    }
  };

  const handleSendMessage = async (e: React.FormEvent | Event) => {
    if ('preventDefault' in e) {
      e.preventDefault();
    }

    if (!newMessage.trim() || !user) return;

    setSending(true);

    try {
      const result = await apiClient.post<Message>('/messages', {
        conversationId,
        senderId: user.id,
        type: 'text',
        content: {
          text: newMessage,
        },
      });

      if (result.success) {
        setMessages([...messages, result.data]);
        setNewMessage('');
      } else {
        alert(result.message || 'Failed to send message');
      }
    } catch {
      alert('An error occurred while sending message');
    } finally {
      setSending(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="container mx-auto p-6">
          <p className="text-center">Loading conversation...</p>
        </div>
      </div>
    );
  }

  if (error || !conversation) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="container mx-auto p-6">
          <Card>
            <CardContent className="py-6">
              <p className="text-red-600 text-center">{error || 'Conversation not found'}</p>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  const getConversationName = () => {
    if (conversation?.name) return conversation.name;

    if (conversation?.type === 'direct' && conversation.participants) {
      const otherParticipant = conversation.participants.find((p) => p.user?.id !== user?.id);
      if (otherParticipant?.user?.displayName) {
        return otherParticipant.user.displayName;
      }
      return 'Direct Message';
    }

    if (conversation?.type === 'group') {
      return 'Group Chat';
    }

    return 'Conversation';
  };

  const handleQuickReply = async (message: string) => {
    setNewMessage(message);
    setTimeout(() => {
      handleSendMessage(new Event('submit'));
    }, 0);
  };

  const handleBlockUser = async () => {
    if (!otherUserId || !user?.id) return;

    if (isOtherUserAdmin) {
      alert('You cannot block administrators.');
      return;
    }

    if (
      !confirm(
        'Are you sure you want to block this user? They will no longer be able to message you.'
      )
    ) {
      return;
    }

    try {
      const result = await apiClient.post('/user-blocks', {
        blockerId: user.id,
        blockedId: otherUserId,
        reason: 'Blocked from conversation',
      });

      if (result.success) {
        setIsUserBlocked(true);
        alert('User has been blocked successfully');
      } else {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const errorResult = result as any;
        if (errorResult.error === 'CONFLICT') {
          setIsUserBlocked(true);
          alert('This user is already blocked');
        } else {
          alert(errorResult.message || 'Failed to block user');
        }
      }
    } catch {
      alert('An error occurred while blocking user');
    }
  };

  const handleUnblockUser = async () => {
    if (!otherUserId || !user?.id) return;

    if (
      !confirm(
        'Are you sure you want to unblock this user? They will be able to message you again.'
      )
    ) {
      return;
    }

    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const getResult = await apiClient.get<any>(
        `/user-blocks?blockerId=${user.id}&blockedId=${otherUserId}`
      );

      if (getResult.success) {
        const blocks = Array.isArray(getResult.data) ? getResult.data : getResult.data.items || [];
        if (blocks.length > 0) {
          const blockId = blocks[0].id;

          const deleteResult = await apiClient.delete(`/user-blocks/${blockId}`);

          if (deleteResult.success) {
            setIsUserBlocked(false);
            alert('User has been unblocked successfully');
          } else {
            alert(deleteResult.message || 'Failed to unblock user');
          }
        }
      }
    } catch {
      alert('An error occurred while unblocking user');
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <div className="flex-1 flex flex-col max-w-5xl mx-auto w-full">
        {/* Chat Header */}
        <ChatHeader
          conversationName={getConversationName()}
          conversationType={conversation?.type || 'direct'}
          avatarUrl={conversation?.avatarUrl}
          onBlockUser={handleBlockUser}
          onUnblockUser={handleUnblockUser}
          isUserBlocked={isUserBlocked}
          showBlockOption={!isOtherUserAdmin}
        />

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-muted/20">
          {messages.length === 0 ? (
            <p className="text-center text-muted-foreground py-12">
              No messages yet. Start the conversation!
            </p>
          ) : (
            messages.map((message) => (
              <MessageBubble
                key={message.id}
                message={message}
                isOwn={message.senderId === user?.id}
              />
            ))
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Blocked User Warning */}
        {isUserBlocked && (
          <div className="border-t bg-red-50 p-4">
            <p className="text-center text-red-700 text-sm">
              You have blocked this user. You cannot send messages until you unblock them.
            </p>
          </div>
        )}

        {/* Quick Reply Chips */}
        {messages.length > 0 && !isUserBlocked && (
          <div className="border-t bg-background">
            <QuickReplyChips onSend={handleQuickReply} />
          </div>
        )}

        {/* Message Input */}
        {!isUserBlocked && (
          <MessageInputBar
            value={newMessage}
            onChange={setNewMessage}
            onSend={() => handleSendMessage(new Event('submit'))}
            disabled={sending}
          />
        )}
      </div>
    </div>
  );
}
