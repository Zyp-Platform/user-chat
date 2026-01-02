/**
 * Tests for EmptyState component
 */

import { describe, it, expect, vi } from 'vitest';
import { render, screen, userEvent } from '@/__tests__/test-utils';
import { EmptyState } from '@/components/ui/EmptyState';
import { MessageCircle } from 'lucide-react';

describe('EmptyState', () => {
  const defaultProps = {
    title: 'No conversations',
  };

  describe('rendering', () => {
    it('renders title', () => {
      render(<EmptyState {...defaultProps} />);
      expect(screen.getByText('No conversations')).toBeInTheDocument();
    });

    it('renders description when provided', () => {
      render(
        <EmptyState
          {...defaultProps}
          description="Start a conversation to get connected"
        />
      );
      expect(screen.getByText('Start a conversation to get connected')).toBeInTheDocument();
    });

    it('does not render description when not provided', () => {
      const { container } = render(<EmptyState {...defaultProps} />);
      const description = container.querySelector('.text-muted-foreground');
      expect(description).not.toBeInTheDocument();
    });

    it('renders icon when provided', () => {
      const { container } = render(<EmptyState {...defaultProps} icon={MessageCircle} />);
      const icon = container.querySelector('svg');
      expect(icon).toBeInTheDocument();
    });

    it('does not render icon when not provided', () => {
      const { container } = render(<EmptyState {...defaultProps} />);
      const iconContainer = container.querySelector('.rounded-full.bg-muted');
      expect(iconContainer).not.toBeInTheDocument();
    });

    it('renders action button when provided', () => {
      render(
        <EmptyState
          {...defaultProps}
          action={{
            label: 'Start Conversation',
            onClick: vi.fn(),
          }}
        />
      );
      expect(screen.getByRole('button', { name: 'Start Conversation' })).toBeInTheDocument();
    });

    it('does not render action button when not provided', () => {
      render(<EmptyState {...defaultProps} />);
      const buttons = screen.queryAllByRole('button');
      expect(buttons).toHaveLength(0);
    });
  });

  describe('action button', () => {
    it('calls onClick when action button is clicked', async () => {
      const onClick = vi.fn();
      render(
        <EmptyState
          {...defaultProps}
          action={{
            label: 'Create New',
            onClick,
          }}
        />
      );

      const button = screen.getByRole('button', { name: 'Create New' });
      await userEvent.click(button);

      expect(onClick).toHaveBeenCalledTimes(1);
    });

    it('button has proper aria-label', () => {
      render(
        <EmptyState
          {...defaultProps}
          action={{
            label: 'Start Chat',
            onClick: vi.fn(),
          }}
        />
      );
      const button = screen.getByRole('button', { name: 'Start Chat' });
      expect(button).toHaveAttribute('aria-label', 'Start Chat');
    });
  });

  describe('complete examples', () => {
    it('renders full empty state with all props', () => {
      const onClick = vi.fn();
      render(
        <EmptyState
          title="No Messages"
          description="You haven't received any messages yet"
          icon={MessageCircle}
          action={{
            label: 'Send Message',
            onClick,
          }}
        />
      );

      expect(screen.getByText('No Messages')).toBeInTheDocument();
      expect(screen.getByText("You haven't received any messages yet")).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Send Message' })).toBeInTheDocument();
    });

    it('renders minimal empty state with only title', () => {
      render(<EmptyState title="Empty" />);
      expect(screen.getByText('Empty')).toBeInTheDocument();
    });
  });

  describe('styling', () => {
    it('applies centered layout classes', () => {
      const { container } = render(<EmptyState {...defaultProps} />);
      const wrapper = container.querySelector('.flex.flex-col.items-center.justify-center');
      expect(wrapper).toBeInTheDocument();
    });

    it('title has proper styling classes', () => {
      render(<EmptyState {...defaultProps} />);
      const title = screen.getByText('No conversations');
      expect(title.tagName).toBe('H3');
      expect(title).toHaveClass('text-lg', 'font-semibold', 'mb-2');
    });

    it('description has proper styling classes', () => {
      render(
        <EmptyState {...defaultProps} description="Test description" />
      );
      const description = screen.getByText('Test description');
      expect(description.tagName).toBe('P');
      expect(description).toHaveClass('text-sm', 'text-muted-foreground', 'max-w-md', 'mb-6');
    });
  });

  describe('accessibility', () => {
    it('icon has aria-hidden attribute', () => {
      const { container } = render(<EmptyState {...defaultProps} icon={MessageCircle} />);
      const icon = container.querySelector('svg');
      expect(icon).toHaveAttribute('aria-hidden', 'true');
    });

    it('action button is keyboard accessible', async () => {
      render(
        <EmptyState
          {...defaultProps}
          action={{
            label: 'Action',
            onClick: vi.fn(),
          }}
        />
      );

      const button = screen.getByRole('button', { name: 'Action' });
      button.focus();
      expect(button).toHaveFocus();
    });
  });

  describe('edge cases', () => {
    it('handles very long title', () => {
      const longTitle = 'A'.repeat(100);
      render(<EmptyState title={longTitle} />);
      expect(screen.getByText(longTitle)).toBeInTheDocument();
    });

    it('handles very long description', () => {
      const longDescription = 'This is a very long description. '.repeat(20);
      const { container } = render(
        <EmptyState {...defaultProps} description={longDescription} />
      );
      const descriptionElement = container.querySelector('.text-muted-foreground');
      expect(descriptionElement).toBeInTheDocument();
      expect(descriptionElement?.textContent).toContain('This is a very long description');
    });

    it('handles special characters in title', () => {
      render(<EmptyState title="No <Messages> Found! @#$%" />);
      expect(screen.getByText('No <Messages> Found! @#$%')).toBeInTheDocument();
    });

    it('handles HTML entities in description', () => {
      render(<EmptyState {...defaultProps} description="You & I have no messages" />);
      expect(screen.getByText('You & I have no messages')).toBeInTheDocument();
    });
  });
});
