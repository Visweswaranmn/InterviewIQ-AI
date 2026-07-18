import { useState } from 'react';
import type { Resume } from '@/types/resume';
import { getErrorMessage } from '@/services/api/errors';
import { Modal } from '@/components/ui/modal';
import { Button } from '@/components/ui/button';
import { TextField } from '@/components/ui/text-field';
import { toast } from '@/store/toast-store';
import { useUpdateResume } from '../hooks/use-resume-mutations';

interface RenameResumeModalProps {
  open: boolean;
  onClose: () => void;
  resume: Resume;
}

export function RenameResumeModal({
  open,
  onClose,
  resume,
}: RenameResumeModalProps) {
  const [name, setName] = useState(resume.name);
  const [error, setError] = useState<string | null>(null);
  const update = useUpdateResume();

  const save = () => {
    const trimmed = name.trim();
    if (!trimmed) {
      setError('Enter a name for this resume.');
      return;
    }
    update.mutate(
      { id: resume.id, body: { name: trimmed } },
      {
        onSuccess: () => {
          toast.success('Resume renamed');
          onClose();
        },
        onError: (err) => setError(getErrorMessage(err)),
      },
    );
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Rename resume"
      size="sm"
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={update.isPending}>
            Cancel
          </Button>
          <Button onClick={save} isLoading={update.isPending}>
            Save
          </Button>
        </>
      }
    >
      <TextField
        label="Resume name"
        value={name}
        error={error ?? undefined}
        onChange={(e) => {
          setName(e.target.value);
          setError(null);
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter') save();
        }}
        autoFocus
      />
    </Modal>
  );
}
