/**
 * Tests for MessageInputBar component
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, userEvent } from '@/__tests__/test-utils';
import { MessageInputBar } from '@/components/conversations/MessageInputBar';

describe('MessageInputBar', () => {
  const defaultProps = {
    value: '',
    onChange: vi.fn(),
    onSend: vi.fn(),
    disabled: false,
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('rendering', () => {
    it('renders textarea with placeholder', () => {
      render(<MessageInputBar {...defaultProps} />);
      expect(screen.getByPlaceholderText('Type a message...')).toBeInTheDocument();
    });

    it('renders custom placeholder', () => {
      render(<MessageInputBar {...defaultProps} placeholder="Custom placeholder..." />);
      expect(screen.getByPlaceholderText('Custom placeholder...')).toBeInTheDocument();
    });

    it('renders send button', () => {
      render(<MessageInputBar {...defaultProps} />);
      const sendButton = screen.getByRole('button');
      expect(sendButton).toBeInTheDocument();
    });

    it('displays current value in textarea', () => {
      render(<MessageInputBar {...defaultProps} value="Hello world" />);
      const textarea = screen.getByDisplayValue('Hello world');
      expect(textarea).toBeInTheDocument();
    });
  });

  describe('user interactions', () => {
    it('calls onChange when user types', async () => {
      const onChange = vi.fn();
      render(<MessageInputBar {...defaultProps} onChange={onChange} />);

      const textarea = screen.getByPlaceholderText('Type a message...');
      await userEvent.type(textarea, 'Hello');

      expect(onChange).toHaveBeenCalled();
    });

    it('calls onTyping when user types', async () => {
      const onTyping = vi.fn();
      render(<MessageInputBar {...defaultProps} onTyping={onTyping} />);

      const textarea = screen.getByPlaceholderText('Type a message...');
      await userEvent.type(textarea, 'H');

      expect(onTyping).toHaveBeenCalled();
    });

    it('calls onSend when send button is clicked', async () => {
      const onSend = vi.fn();
      render(<MessageInputBar {...defaultProps} value="Test message" onSend={onSend} />);

      const sendButton = screen.getByRole('button');
      await userEvent.click(sendButton);

      expect(onSend).toHaveBeenCalledTimes(1);
    });

    it('calls onSend when Enter key is pressed', async () => {
      const onSend = vi.fn();
      render(<MessageInputBar {...defaultProps} value="Test message" onSend={onSend} />);

      const textarea = screen.getByPlaceholderText('Type a message...');
      await userEvent.type(textarea, '{Enter}');

      expect(onSend).toHaveBeenCalledTimes(1);
    });

    it('does not call onSend when Shift+Enter is pressed', async () => {
      const onSend = vi.fn();
      render(<MessageInputBar {...defaultProps} value="Test message" onSend={onSend} />);

      const textarea = screen.getByPlaceholderText('Type a message...');
      await userEvent.type(textarea, '{Shift>}{Enter}{/Shift}');

      expect(onSend).not.toHaveBeenCalled();
    });

    it('does not call onSend when value is empty', async () => {
      const onSend = vi.fn();
      render(<MessageInputBar {...defaultProps} value="" onSend={onSend} />);

      const textarea = screen.getByPlaceholderText('Type a message...');
      await userEvent.type(textarea, '{Enter}');

      expect(onSend).not.toHaveBeenCalled();
    });

    it('does not call onSend when value is only whitespace', async () => {
      const onSend = vi.fn();
      render(<MessageInputBar {...defaultProps} value="   " onSend={onSend} />);

      const sendButton = screen.getByRole('button');
      await userEvent.click(sendButton);

      expect(onSend).not.toHaveBeenCalled();
    });
  });

  describe('disabled state', () => {
    it('disables textarea when disabled prop is true', () => {
      render(<MessageInputBar {...defaultProps} disabled={true} />);
      const textarea = screen.getByPlaceholderText('Type a message...');
      expect(textarea).toBeDisabled();
    });

    it('disables send button when disabled prop is true', () => {
      render(<MessageInputBar {...defaultProps} disabled={true} value="Test" />);
      const sendButton = screen.getByRole('button');
      expect(sendButton).toBeDisabled();
    });

    it('disables send button when value is empty', () => {
      render(<MessageInputBar {...defaultProps} value="" />);
      const sendButton = screen.getByRole('button');
      expect(sendButton).toBeDisabled();
    });

    it('disables send button when value is whitespace', () => {
      render(<MessageInputBar {...defaultProps} value="   " />);
      const sendButton = screen.getByRole('button');
      expect(sendButton).toBeDisabled();
    });

    it('enables send button when value is not empty and not disabled', () => {
      render(<MessageInputBar {...defaultProps} value="Test message" disabled={false} />);
      const sendButton = screen.getByRole('button');
      expect(sendButton).not.toBeDisabled();
    });

    it('does not call onSend when disabled', async () => {
      const onSend = vi.fn();
      render(<MessageInputBar {...defaultProps} value="Test" disabled={true} onSend={onSend} />);

      const sendButton = screen.getByRole('button');
      await userEvent.click(sendButton);

      expect(onSend).not.toHaveBeenCalled();
    });
  });

  describe('textarea behavior', () => {
    it('allows multi-line input with Shift+Enter', async () => {
      const onChange = vi.fn();
      render(<MessageInputBar {...defaultProps} onChange={onChange} />);

      const textarea = screen.getByPlaceholderText('Type a message...');
      await userEvent.type(textarea, 'Line 1{Shift>}{Enter}{/Shift}Line 2');

      expect(onChange).toHaveBeenCalled();
    });

    it('has correct initial rows', () => {
      render(<MessageInputBar {...defaultProps} />);
      const textarea = screen.getByPlaceholderText('Type a message...') as HTMLTextAreaElement;
      expect(textarea.getAttribute('rows')).toBe('1');
    });
  });

  describe('accessibility', () => {
    it('textarea is keyboard accessible', async () => {
      render(<MessageInputBar {...defaultProps} />);
      const textarea = screen.getByPlaceholderText('Type a message...');

      textarea.focus();
      expect(textarea).toHaveFocus();
    });

    it('send button is keyboard accessible', async () => {
      render(<MessageInputBar {...defaultProps} value="Test" />);
      const sendButton = screen.getByRole('button');

      sendButton.focus();
      expect(sendButton).toHaveFocus();
    });

    it('send button has proper type attribute', () => {
      render(<MessageInputBar {...defaultProps} />);
      const sendButton = screen.getByRole('button');
      expect(sendButton).toHaveAttribute('type', 'button');
    });
  });

  describe('edge cases', () => {
    it('handles rapid typing', async () => {
      const onChange = vi.fn();
      const onTyping = vi.fn();
      render(<MessageInputBar {...defaultProps} onChange={onChange} onTyping={onTyping} />);

      const textarea = screen.getByPlaceholderText('Type a message...');
      await userEvent.type(textarea, 'Hello World!', { delay: 1 });

      expect(onChange).toHaveBeenCalled();
      expect(onTyping).toHaveBeenCalled();
    });

    it('handles empty onTyping callback gracefully', async () => {
      render(<MessageInputBar {...defaultProps} />);

      const textarea = screen.getByPlaceholderText('Type a message...');
      await expect(userEvent.type(textarea, 'Test')).resolves.not.toThrow();
    });

    it('handles value with special characters', () => {
      const specialChars = '!@#$%^&*()_+-=[]{}|;:",.<>?/~`';
      render(<MessageInputBar {...defaultProps} value={specialChars} />);
      expect(screen.getByDisplayValue(specialChars)).toBeInTheDocument();
    });

    it('handles value with emojis', () => {
      const emojiValue = '👍 😀 ❤️ 🎉';
      render(<MessageInputBar {...defaultProps} value={emojiValue} />);
      expect(screen.getByDisplayValue(emojiValue)).toBeInTheDocument();
    });

    it('handles very long messages', () => {
      const longMessage = 'A'.repeat(1000);
      render(<MessageInputBar {...defaultProps} value={longMessage} />);
      expect(screen.getByDisplayValue(longMessage)).toBeInTheDocument();
    });
  });
});
