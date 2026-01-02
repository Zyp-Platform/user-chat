/**
 * Tests for SearchBar component
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, userEvent } from '@/__tests__/test-utils';
import { SearchBar } from '@/components/conversations/SearchBar';

describe('SearchBar', () => {
  const defaultProps = {
    value: '',
    onChange: vi.fn(),
    onClear: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('rendering', () => {
    it('renders input with default placeholder', () => {
      render(<SearchBar {...defaultProps} />);
      expect(screen.getByPlaceholderText('Search conversations or users...')).toBeInTheDocument();
    });

    it('renders input with custom placeholder', () => {
      render(<SearchBar {...defaultProps} placeholder="Custom search..." />);
      expect(screen.getByPlaceholderText('Custom search...')).toBeInTheDocument();
    });

    it('renders search icon', () => {
      const { container } = render(<SearchBar {...defaultProps} />);
      const searchIcon = container.querySelector('svg');
      expect(searchIcon).toBeInTheDocument();
    });

    it('renders current value', () => {
      render(<SearchBar {...defaultProps} value="test query" />);
      expect(screen.getByDisplayValue('test query')).toBeInTheDocument();
    });
  });

  describe('clear button', () => {
    it('shows clear button when value is not empty', () => {
      render(<SearchBar {...defaultProps} value="test" />);
      const clearButton = screen.getByRole('button');
      expect(clearButton).toBeInTheDocument();
    });

    it('does not show clear button when value is empty', () => {
      render(<SearchBar {...defaultProps} value="" />);
      const buttons = screen.queryAllByRole('button');
      expect(buttons).toHaveLength(0);
    });

    it('calls onClear when clear button is clicked', async () => {
      const onClear = vi.fn();
      render(<SearchBar {...defaultProps} value="test" onClear={onClear} />);

      const clearButton = screen.getByRole('button');
      await userEvent.click(clearButton);

      expect(onClear).toHaveBeenCalledTimes(1);
    });
  });

  describe('user interactions', () => {
    it('calls onChange when user types', async () => {
      const onChange = vi.fn();
      render(<SearchBar {...defaultProps} onChange={onChange} />);

      const input = screen.getByPlaceholderText('Search conversations or users...');
      await userEvent.type(input, 'test');

      expect(onChange).toHaveBeenCalled();
    });

    it('updates value as user types', async () => {
      const onChange = vi.fn((value) => value);
      render(<SearchBar {...defaultProps} onChange={onChange} />);

      const input = screen.getByPlaceholderText('Search conversations or users...');
      await userEvent.type(input, 'John');

      expect(onChange).toHaveBeenCalledTimes(4); // Once per character
    });
  });

  describe('autoFocus', () => {
    it('focuses input when autoFocus is true', () => {
      render(<SearchBar {...defaultProps} autoFocus={true} />);
      const input = screen.getByPlaceholderText('Search conversations or users...');
      expect(input).toHaveFocus();
    });

    it('does not focus input when autoFocus is false', () => {
      render(<SearchBar {...defaultProps} autoFocus={false} />);
      const input = screen.getByPlaceholderText('Search conversations or users...');
      expect(input).not.toHaveFocus();
    });
  });

  describe('input attributes', () => {
    it('has correct type attribute', () => {
      render(<SearchBar {...defaultProps} />);
      const input = screen.getByPlaceholderText('Search conversations or users...');
      expect(input).toHaveAttribute('type', 'text');
    });

    it('applies correct CSS classes', () => {
      render(<SearchBar {...defaultProps} />);
      const input = screen.getByPlaceholderText('Search conversations or users...');
      expect(input).toHaveClass('pl-10', 'pr-10');
    });
  });

  describe('edge cases', () => {
    it('handles rapid typing', async () => {
      const onChange = vi.fn();
      render(<SearchBar {...defaultProps} onChange={onChange} />);

      const input = screen.getByPlaceholderText('Search conversations or users...');
      await userEvent.type(input, 'Hello World', { delay: 1 });

      expect(onChange).toHaveBeenCalled();
    });

    it('handles special characters', async () => {
      const onChange = vi.fn();
      render(<SearchBar {...defaultProps} onChange={onChange} />);

      const input = screen.getByPlaceholderText('Search conversations or users...');
      await userEvent.type(input, '!@#$%');

      expect(onChange).toHaveBeenCalled();
    });

    it('handles emojis', async () => {
      const onChange = vi.fn();
      render(<SearchBar {...defaultProps} onChange={onChange} />);

      const input = screen.getByPlaceholderText('Search conversations or users...');
      await userEvent.type(input, '👍😀');

      expect(onChange).toHaveBeenCalled();
    });

    it('handles very long input', async () => {
      const longValue = 'A'.repeat(200);
      render(<SearchBar {...defaultProps} value={longValue} />);

      const input = screen.getByDisplayValue(longValue);
      expect(input).toBeInTheDocument();
    });

    it('handles empty string after having value', () => {
      const { rerender } = render(<SearchBar {...defaultProps} value="test" />);
      expect(screen.getByRole('button')).toBeInTheDocument();

      rerender(<SearchBar {...defaultProps} value="" />);
      expect(screen.queryByRole('button')).not.toBeInTheDocument();
    });
  });

  describe('accessibility', () => {
    it('input is keyboard accessible', async () => {
      render(<SearchBar {...defaultProps} />);
      const input = screen.getByPlaceholderText('Search conversations or users...');

      input.focus();
      expect(input).toHaveFocus();
    });

    it('clear button is keyboard accessible', async () => {
      render(<SearchBar {...defaultProps} value="test" />);
      const clearButton = screen.getByRole('button');

      clearButton.focus();
      expect(clearButton).toHaveFocus();
    });

    it('clear button has proper type attribute', () => {
      render(<SearchBar {...defaultProps} value="test" />);
      const clearButton = screen.getByRole('button');
      expect(clearButton).toHaveAttribute('type', 'button');
    });
  });
});
