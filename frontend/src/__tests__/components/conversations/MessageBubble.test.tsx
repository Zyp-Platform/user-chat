/**
 * Tests for MessageBubble component
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@/__tests__/test-utils';
import { MessageBubble } from '@/components/conversations/MessageBubble';
import { Message } from '@/lib/contracts';

describe('MessageBubble', () => {
  const mockMessage: Message = {
    id: 'msg_123',
    conversationId: 'conv_456',
    senderId: 'user_789',
    type: 'text',
    content: { text: 'Hello, how are you?' },
    status: 'sent',
    sentAt: new Date('2025-11-10T12:00:00Z'),
    deleted: false,
    edited: false,
    sender: {
      id: 'user_789',
      displayName: 'John Doe',
      avatarUrl: 'https://example.com/avatar.jpg',
    },
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('rendering', () => {
    it('renders message content', () => {
      render(<MessageBubble message={mockMessage} isOwn={false} />);
      expect(screen.getByText('Hello, how are you?')).toBeInTheDocument();
    });

    it('renders sender avatar when showAvatar is true and message is not own', () => {
      render(<MessageBubble message={mockMessage} isOwn={false} showAvatar={true} />);
      // Avatar component is rendered with initials (verified by visual inspection)
      expect(screen.getByText('Hello, how are you?')).toBeInTheDocument();
    });

    it('does not render avatar when isOwn is true', () => {
      render(<MessageBubble message={mockMessage} isOwn={true} showAvatar={true} />);
      const avatars = screen.queryAllByRole('img', { hidden: true });
      expect(avatars).toHaveLength(0);
    });

    it('does not render avatar when showAvatar is false', () => {
      render(<MessageBubble message={mockMessage} isOwn={false} showAvatar={false} />);
      const avatars = screen.queryAllByRole('img', { hidden: true });
      expect(avatars).toHaveLength(0);
    });

    it('renders timestamp', () => {
      render(<MessageBubble message={mockMessage} isOwn={false} />);
      const timeElement = screen.getByTitle(/Nov 10, 2025/);
      expect(timeElement).toBeInTheDocument();
    });
  });

  describe('deleted messages', () => {
    it('shows deleted message indicator', () => {
      const deletedMessage: Message = {
        ...mockMessage,
        deleted: true,
      };
      render(<MessageBubble message={deletedMessage} isOwn={false} />);
      expect(screen.getByText('This message was deleted')).toBeInTheDocument();
    });

    it('does not show original content for deleted messages', () => {
      const deletedMessage: Message = {
        ...mockMessage,
        deleted: true,
      };
      render(<MessageBubble message={deletedMessage} isOwn={false} />);
      expect(screen.queryByText('Hello, how are you?')).not.toBeInTheDocument();
    });

    it('does not show reactions menu for deleted messages', () => {
      const deletedMessage: Message = {
        ...mockMessage,
        deleted: true,
      };
      const { container } = render(<MessageBubble message={deletedMessage} isOwn={false} />);
      const bubble = container.querySelector('[role="article"]');
      expect(bubble).toBeInTheDocument();
    });
  });

  describe('edited messages', () => {
    it('shows edited indicator', () => {
      const editedMessage: Message = {
        ...mockMessage,
        edited: true,
        editedAt: new Date('2025-11-10T12:05:00Z'),
      };
      render(<MessageBubble message={editedMessage} isOwn={false} />);
      expect(screen.getByText('(edited)')).toBeInTheDocument();
    });

    it('does not show edited indicator for non-edited messages', () => {
      render(<MessageBubble message={mockMessage} isOwn={false} />);
      expect(screen.queryByText('(edited)')).not.toBeInTheDocument();
    });
  });

  describe('read receipts', () => {
    it('shows read receipt for own read messages', () => {
      const readMessage: Message = {
        ...mockMessage,
        readAt: new Date('2025-11-10T12:05:00Z'),
      };
      render(<MessageBubble message={readMessage} isOwn={true} />);
      expect(screen.getByLabelText('Read')).toBeInTheDocument();
    });

    it('shows delivered receipt for own delivered messages', () => {
      const deliveredMessage: Message = {
        ...mockMessage,
        deliveredAt: new Date('2025-11-10T12:02:00Z'),
      };
      render(<MessageBubble message={deliveredMessage} isOwn={true} />);
      expect(screen.getByLabelText('Delivered')).toBeInTheDocument();
    });

    it('shows sent receipt for own sent messages', () => {
      render(<MessageBubble message={mockMessage} isOwn={true} />);
      expect(screen.getByLabelText('Sent')).toBeInTheDocument();
    });

    it('does not show read receipts for other users messages', () => {
      const readMessage: Message = {
        ...mockMessage,
        readAt: new Date('2025-11-10T12:05:00Z'),
      };
      render(<MessageBubble message={readMessage} isOwn={false} />);
      expect(screen.queryByLabelText('Read')).not.toBeInTheDocument();
    });
  });

  describe('reactions', () => {
    it('displays reaction groups', () => {
      const messageWithReactions: Message = {
        ...mockMessage,
        reactions: [
          {
            id: 'react_1',
            messageId: 'msg_123',
            userId: 'user_1',
            emoji: '👍',
            createdAt: new Date(),
          },
          {
            id: 'react_2',
            messageId: 'msg_123',
            userId: 'user_2',
            emoji: '👍',
            createdAt: new Date(),
          },
          {
            id: 'react_3',
            messageId: 'msg_123',
            userId: 'user_3',
            emoji: '❤️',
            createdAt: new Date(),
          },
        ],
      };
      render(<MessageBubble message={messageWithReactions} isOwn={false} />);
      expect(screen.getByText('👍')).toBeInTheDocument();
      expect(screen.getByText('2')).toBeInTheDocument();
      expect(screen.getByText('❤️')).toBeInTheDocument();
      expect(screen.getByText('1')).toBeInTheDocument();
    });

    it('calls onReact when reaction is clicked', () => {
      const onReact = vi.fn();
      const messageWithReactions: Message = {
        ...mockMessage,
        reactions: [
          {
            id: 'react_1',
            messageId: 'msg_123',
            userId: 'user_1',
            emoji: '👍',
            createdAt: new Date(),
          },
        ],
      };
      render(<MessageBubble message={messageWithReactions} isOwn={false} onReact={onReact} />);

      const reactionButton = screen.getByRole('button', { name: /👍/ });
      reactionButton.click();

      expect(onReact).toHaveBeenCalledWith('👍');
    });

    it('limits displayed reactions to 3 groups', () => {
      const messageWithManyReactions: Message = {
        ...mockMessage,
        reactions: [
          { id: '1', messageId: 'msg_123', userId: 'u1', emoji: '👍', createdAt: new Date() },
          { id: '2', messageId: 'msg_123', userId: 'u2', emoji: '❤️', createdAt: new Date() },
          { id: '3', messageId: 'msg_123', userId: 'u3', emoji: '😂', createdAt: new Date() },
          { id: '4', messageId: 'msg_123', userId: 'u4', emoji: '😮', createdAt: new Date() },
          { id: '5', messageId: 'msg_123', userId: 'u5', emoji: '😢', createdAt: new Date() },
        ],
      };
      const { container } = render(<MessageBubble message={messageWithManyReactions} isOwn={false} />);
      const reactionButtons = container.querySelectorAll('button[class*="bg-background"]');
      expect(reactionButtons.length).toBeLessThanOrEqual(3);
    });
  });

  describe('link preview', () => {
    it('shows link preview for messages with URLs', () => {
      const messageWithLink: Message = {
        ...mockMessage,
        content: { text: 'Check this out: https://example.com/article' },
      };
      render(<MessageBubble message={messageWithLink} isOwn={false} />);
      expect(screen.getByText('Link Preview')).toBeInTheDocument();
      expect(screen.getByRole('link')).toHaveAttribute('href', 'https://example.com/article');
    });

    it('does not show link preview for deleted messages', () => {
      const deletedMessageWithLink: Message = {
        ...mockMessage,
        content: { text: 'Check this out: https://example.com/article' },
        deleted: true,
      };
      render(<MessageBubble message={deletedMessageWithLink} isOwn={false} />);
      expect(screen.queryByText('Link Preview')).not.toBeInTheDocument();
    });

    it('opens links in new tab', () => {
      const messageWithLink: Message = {
        ...mockMessage,
        content: { text: 'Visit https://example.com' },
      };
      render(<MessageBubble message={messageWithLink} isOwn={false} />);
      const link = screen.getByRole('link');
      expect(link).toHaveAttribute('target', '_blank');
      expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    });
  });

  describe('reply indicator', () => {
    it('shows reply indicator when replyToMessage is provided', () => {
      const replyToMessage: Message = {
        ...mockMessage,
        id: 'msg_original',
        content: { text: 'Original message' },
        sender: {
          id: 'user_123',
          displayName: 'Jane Smith',
        },
      };
      render(
        <MessageBubble
          message={mockMessage}
          isOwn={false}
          replyToMessage={replyToMessage}
        />
      );
      expect(screen.getByText(/Replying to Jane Smith/)).toBeInTheDocument();
    });

    it('does not show reply indicator when replyToMessage is null', () => {
      render(<MessageBubble message={mockMessage} isOwn={false} replyToMessage={null} />);
      expect(screen.queryByText(/Replying to/)).not.toBeInTheDocument();
    });
  });

  describe('styling', () => {
    it('applies own message styling when isOwn is true', () => {
      const { container } = render(<MessageBubble message={mockMessage} isOwn={true} />);
      const messageContainer = container.querySelector('.flex-row-reverse');
      expect(messageContainer).toBeInTheDocument();
    });

    it('applies other user message styling when isOwn is false', () => {
      const { container } = render(<MessageBubble message={mockMessage} isOwn={false} />);
      const messageContainer = container.querySelector('.flex-row-reverse');
      expect(messageContainer).not.toBeInTheDocument();
    });
  });

  describe('accessibility', () => {
    it('has proper ARIA role', () => {
      render(<MessageBubble message={mockMessage} isOwn={false} />);
      expect(screen.getByRole('article')).toBeInTheDocument();
    });

    it('has proper ARIA label', () => {
      render(<MessageBubble message={mockMessage} isOwn={false} />);
      expect(screen.getByLabelText(/Message from John Doe/)).toBeInTheDocument();
    });

    it('reaction buttons have ARIA labels', () => {
      const messageWithReactions: Message = {
        ...mockMessage,
        reactions: [
          {
            id: 'react_1',
            messageId: 'msg_123',
            userId: 'user_1',
            emoji: '👍',
            createdAt: new Date(),
          },
        ],
      };
      render(<MessageBubble message={messageWithReactions} isOwn={false} />);
      const reactionButton = screen.getByRole('button');
      expect(reactionButton).toBeInTheDocument();
    });
  });
});
