import { useState } from 'react';
import { getErrorMessage } from '@/services/api/errors';
import { Alert } from '@/components/ui/alert';
import { Modal } from '@/components/ui/modal';
import { ResumeDropzone } from './resume-dropzone';

interface ResumeUploadModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description: string;
  // does the actual upload — the modal takes care of loading/errors/closing
  onUpload: (file: File) => Promise<unknown>;
}

// Dropzone in a modal, shared by "new resume" and "add a version". Holds the
// in-flight and error state for the upload itself.
export function ResumeUploadModal({
  open,
  onClose,
  title,
  description,
  onUpload,
}: ResumeUploadModalProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const close = () => {
    if (isUploading) return;
    setError(null);
    onClose();
  };

  const handleFile = async (file: File) => {
    setError(null);
    setIsUploading(true);
    try {
      await onUpload(file);
      onClose();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={close}
      title={title}
      description={description}
      dismissible={!isUploading}
    >
      {error && (
        <Alert variant="error" className="mb-4">
          {error}
        </Alert>
      )}
      <ResumeDropzone onFileAccepted={handleFile} isUploading={isUploading} />
    </Modal>
  );
}
