import { describe, expect, it, vi, beforeEach } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithProviders } from '@/test/utils';

const mutate = vi.fn();
const logout = vi.fn();
let isPending = false;

vi.mock('../hooks/use-settings', () => ({
  useDeleteAccount: () => ({ mutate, isPending }),
}));
vi.mock('@/features/auth/hooks/use-auth-mutations', () => ({
  useLogout: () => logout,
}));

import { DeleteAccountDialog } from './delete-account-dialog';

describe('DeleteAccountDialog', () => {
  beforeEach(() => {
    isPending = false;
    vi.clearAllMocks();
  });

  it('keeps the confirm button disabled until "DELETE" is typed exactly', async () => {
    const user = userEvent.setup();
    renderWithProviders(<DeleteAccountDialog open onClose={vi.fn()} />);

    const confirmButton = screen.getByRole('button', { name: 'Delete account' });
    expect(confirmButton).toBeDisabled();

    const input = screen.getByLabelText(/type delete to confirm/i);
    await user.type(input, 'delete'); // wrong case
    expect(confirmButton).toBeDisabled();

    await user.clear(input);
    await user.type(input, 'DELETE');
    expect(confirmButton).toBeEnabled();
  });

  it('does not call the mutation while disabled', async () => {
    const user = userEvent.setup();
    renderWithProviders(<DeleteAccountDialog open onClose={vi.fn()} />);
    await user.click(screen.getByRole('button', { name: 'Delete account' }));
    expect(mutate).not.toHaveBeenCalled();
  });

  it('calls the delete mutation once confirmed', async () => {
    const user = userEvent.setup();
    renderWithProviders(<DeleteAccountDialog open onClose={vi.fn()} />);
    await user.type(screen.getByLabelText(/type delete to confirm/i), 'DELETE');
    await user.click(screen.getByRole('button', { name: 'Delete account' }));
    expect(mutate).toHaveBeenCalledOnce();
  });

  it('does not render when closed', () => {
    renderWithProviders(<DeleteAccountDialog open={false} onClose={vi.fn()} />);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('prevents closing while the deletion is in flight', async () => {
    isPending = true;
    const onClose = vi.fn();
    const user = userEvent.setup();
    renderWithProviders(<DeleteAccountDialog open onClose={onClose} />);
    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(onClose).not.toHaveBeenCalled();
  });
});
