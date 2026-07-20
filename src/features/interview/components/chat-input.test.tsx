import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ChatInput } from './chat-input';

describe('ChatInput', () => {
  it('sends on Enter and clears the field', async () => {
    const onSend = vi.fn();
    render(<ChatInput onSend={onSend} />);
    const box = screen.getByLabelText('Your answer');
    await userEvent.type(box, 'My answer{Enter}');
    expect(onSend).toHaveBeenCalledWith('My answer');
    expect(box).toHaveValue('');
  });

  it('inserts a newline on Shift+Enter without sending', async () => {
    const onSend = vi.fn();
    render(<ChatInput onSend={onSend} />);
    const box = screen.getByLabelText('Your answer');
    await userEvent.type(box, 'line one{Shift>}{Enter}{/Shift}line two');
    expect(onSend).not.toHaveBeenCalled();
    expect(box).toHaveValue('line one\nline two');
  });

  it('does not send empty input', async () => {
    const onSend = vi.fn();
    render(<ChatInput onSend={onSend} />);
    await userEvent.type(screen.getByLabelText('Your answer'), '   {Enter}');
    expect(onSend).not.toHaveBeenCalled();
  });

  it('disables sending while the interviewer responds', () => {
    render(<ChatInput onSend={vi.fn()} disabled />);
    expect(screen.getByRole('button', { name: 'Send answer' })).toBeDisabled();
  });
});
