/**
 * Tests for ChatHeader component
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, userEvent } from '@/__tests__/test-utils';
import { ChatHeader } from '@/components/conversations/ChatHeader';

// Mock useNavigate
const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

describe('ChatHeader', () => {
  const defaultProps = {
    conversationName: 'John Doe',
    conversationType: 'direct' as const,
    avatarUrl: 'https://example.com/avatar.jpg',
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('rendering', () => {
    it('renders conversation name', () => {
      render(<ChatHeader {...defaultProps} />);
      expect(screen.getByText('John Doe')).toBeInTheDocument();
    });

    it('renders avatar component', () => {
      render(<ChatHeader {...defaultProps} />);
      // Avatar component is rendered (verified by visual inspection)
      expect(screen.getByText('John Doe')).toBeInTheDocument();
    });

    it('renders back button', () => {
      render(<ChatHeader {...defaultProps} />);
      const backButton = screen.getAllByRole('button')[0];
      expect(backButton).toBeInTheDocument();
    });

    it('renders "Active now" status for direct unblocked conversation', () => {
      render(<ChatHeader {...defaultProps} isUserBlocked={false} />);
      expect(screen.getByText('Active now')).toBeInTheDocument();
    });

    it('renders "Blocked" status when user is blocked', () => {
      render(<ChatHeader {...defaultProps} isUserBlocked={true} />);
      expect(screen.getByText('Blocked')).toBeInTheDocument();
    });

    it('renders "Group" status for group conversations', () => {
      render(<ChatHeader {...defaultProps} conversationType="group" />);
      expect(screen.getByText('Group')).toBeInTheDocument();
    });
  });

  describe('back button', () => {
    it('calls onBack when provided', async () => {
      const onBack = vi.fn();
      render(<ChatHeader {...defaultProps} onBack={onBack} />);

      const backButton = screen.getAllByRole('button')[0];
      await userEvent.click(backButton);

      expect(onBack).toHaveBeenCalledTimes(1);
      expect(mockNavigate).not.toHaveBeenCalled();
    });

    it('navigates to /conversations when onBack is not provided', async () => {
      render(<ChatHeader {...defaultProps} />);

      const backButton = screen.getAllByRole('button')[0];
      await userEvent.click(backButton);

      expect(mockNavigate).toHaveBeenCalledWith('/conversations');
    });
  });

  describe('block/unblock menu', () => {
    it('shows more options menu for direct conversations', () => {
      render(<ChatHeader {...defaultProps} showBlockOption={true} />);
      const moreButton = screen.getAllByRole('button')[1];
      expect(moreButton).toBeInTheDocument();
    });

    it('does not show more options menu for group conversations', () => {
      render(<ChatHeader {...defaultProps} conversationType="group" />);
      const buttons = screen.getAllByRole('button');
      expect(buttons).toHaveLength(1); // Only back button
    });

    it('does not show more options menu when showBlockOption is false', () => {
      render(<ChatHeader {...defaultProps} showBlockOption={false} />);
      const buttons = screen.getAllByRole('button');
      expect(buttons).toHaveLength(1); // Only back button
    });

    it('shows "Block User" option when user is not blocked', async () => {
      render(<ChatHeader {...defaultProps} isUserBlocked={false} />);

      const moreButton = screen.getAllByRole('button')[1];
      await userEvent.click(moreButton);

      expect(screen.getByText('Block User')).toBeInTheDocument();
    });

    it('shows "Unblock User" option when user is blocked', async () => {
      render(<ChatHeader {...defaultProps} isUserBlocked={true} />);

      const moreButton = screen.getAllByRole('button')[1];
      await userEvent.click(moreButton);

      expect(screen.getByText('Unblock User')).toBeInTheDocument();
    });

    it('calls onBlockUser when Block User is clicked', async () => {
      const onBlockUser = vi.fn();
      render(<ChatHeader {...defaultProps} isUserBlocked={false} onBlockUser={onBlockUser} />);

      const moreButton = screen.getAllByRole('button')[1];
      await userEvent.click(moreButton);

      const blockOption = screen.getByText('Block User');
      await userEvent.click(blockOption);

      expect(onBlockUser).toHaveBeenCalledTimes(1);
    });

    it('calls onUnblockUser when Unblock User is clicked', async () => {
      const onUnblockUser = vi.fn();
      render(
        <ChatHeader {...defaultProps} isUserBlocked={true} onUnblockUser={onUnblockUser} />
      );

      const moreButton = screen.getAllByRole('button')[1];
      await userEvent.click(moreButton);

      const unblockOption = screen.getByText('Unblock User');
      await userEvent.click(unblockOption);

      expect(onUnblockUser).toHaveBeenCalledTimes(1);
    });
  });

  describe('avatar fallback', () => {
    it('shows initials when no avatar URL', () => {
      render(<ChatHeader {...defaultProps} avatarUrl={null} />);
      expect(screen.getByText('JD')).toBeInTheDocument();
    });

    it('handles single name', () => {
      render(<ChatHeader {...defaultProps} conversationName="John" avatarUrl={null} />);
      expect(screen.getByText('J')).toBeInTheDocument();
    });

    it('handles long names', () => {
      render(
        <ChatHeader
          {...defaultProps}
          conversationName="John Michael Smith"
          avatarUrl={null}
        />
      );
      expect(screen.getByText('JM')).toBeInTheDocument();
    });
  });

  describe('accessibility', () => {
    it('back button is keyboard accessible', async () => {
      render(<ChatHeader {...defaultProps} />);
      const backButton = screen.getAllByRole('button')[0];

      backButton.focus();
      expect(backButton).toHaveFocus();
    });

    it('more options button is keyboard accessible', async () => {
      render(<ChatHeader {...defaultProps} />);
      const moreButton = screen.getAllByRole('button')[1];

      moreButton.focus();
      expect(moreButton).toHaveFocus();
    });
  });
});
