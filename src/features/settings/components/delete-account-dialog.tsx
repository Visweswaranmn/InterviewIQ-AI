import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '@/constants/routes';
import { getErrorMessage } from '@/services/api/errors';
import { Modal } from '@/components/ui/modal';
import { Button } from '@/components/ui/button';
import { TextField } from '@/components/ui/text-field';
import { Alert } from '@/components/ui/alert';
import { useLogout } from '@/features/auth/hooks/use-auth-mutations';
import { toast } from '@/store/toast-store';
import { useDeleteAccount } from '../hooks/use-settings';

const CONFIRM_PHRASE = 'DELETE';

interface DeleteAccountDialogProps {
  open: boolean;
  onClose: () => void;
}

/**
 * Guards permanent account deletion behind a typed confirmation phrase, since
 * this genuinely and irreversibly erases every record the user owns.
 */
export function DeleteAccountDialog({ open, onClose }: DeleteAccountDialogProps) {
  const [confirmText, setConfirmText] = useState('');
  const deleteAccount = useDeleteAccount();
  const logout = useLogout();
  const navigate = useNavigate();

  const canConfirm = confirmText.trim() === CONFIRM_PHRASE;

  const handleClose = () => {
    if (deleteAccount.isPending) return;
    setConfirmText('');
    onClose();
  };

  const handleConfirm = () => {
    if (!canConfirm) return;
    deleteAccount.mutate(undefined, {
      onSuccess: () => {
        logout();
        toast.success('Account deleted', {
          description: 'All of your data has been permanently removed.',
        });
        navigate(ROUTES.home);
      },
      onError: (error) => {
        toast.error('Could not delete account', {
          description: getErrorMessage(error),
        });
      },
    });
  };

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Delete your account"
      size="sm"
      dismissible={!deleteAccount.isPending}
      footer={
        <>
          <Button variant="outline" onClick={handleClose} disabled={deleteAccount.isPending}>
            Cancel
          </Button>
          <Button
            variant="destructive"
            onClick={handleConfirm}
            disabled={!canConfirm}
            isLoading={deleteAccount.isPending}
          >
            Delete account
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <Alert variant="error">
          This permanently deletes your resumes, interviews, feedback, learning
          plan, and every other record tied to your account. This can't be undone.
        </Alert>
        <TextField
          label={`Type ${CONFIRM_PHRASE} to confirm`}
          value={confirmText}
          onChange={(e) => setConfirmText(e.target.value)}
          placeholder={CONFIRM_PHRASE}
          autoFocus
          disabled={deleteAccount.isPending}
        />
      </div>
    </Modal>
  );
}
