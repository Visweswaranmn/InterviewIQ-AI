import { useCallback, useState } from 'react';
import { useDropzone, type FileRejection } from 'react-dropzone';
import { Loader2, UploadCloud } from 'lucide-react';
import { cn, formatBytes } from '@/lib/utils';
import { Alert } from '@/components/ui/alert';
import { ACCEPTED_RESUME_TYPES, MAX_RESUME_SIZE_BYTES } from '../constants';

interface ResumeDropzoneProps {
  onFileAccepted: (file: File) => void;
  isUploading?: boolean;
  disabled?: boolean;
  className?: string;
}

/** Turn a rejection into a friendly, specific message. */
function describeRejection(rejection: FileRejection): string {
  const code = rejection.errors[0]?.code;
  if (code === 'file-too-large') {
    return `That file is too large. The limit is ${formatBytes(MAX_RESUME_SIZE_BYTES, 0)}.`;
  }
  if (code === 'file-invalid-type') {
    return 'Unsupported file type. Please upload a PDF or DOCX.';
  }
  return 'That file could not be accepted. Please try another.';
}

/**
 * Accessible drag-and-drop upload area for a single resume file. Validates type
 * and size client-side, surfacing clear inline errors before anything is sent.
 */
export function ResumeDropzone({
  onFileAccepted,
  isUploading = false,
  disabled = false,
  className,
}: ResumeDropzoneProps) {
  const [error, setError] = useState<string | null>(null);

  const onDrop = useCallback(
    (accepted: File[], rejections: FileRejection[]) => {
      if (rejections.length > 0) {
        setError(describeRejection(rejections[0]!));
        return;
      }
      setError(null);
      const file = accepted[0];
      if (file) onFileAccepted(file);
    },
    [onFileAccepted],
  );

  const { getRootProps, getInputProps, isDragActive, isDragReject } = useDropzone(
    {
      onDrop,
      accept: ACCEPTED_RESUME_TYPES,
      maxSize: MAX_RESUME_SIZE_BYTES,
      multiple: false,
      disabled: disabled || isUploading,
    },
  );

  return (
    <div className={className}>
      <div
        {...getRootProps()}
        className={cn(
          'flex cursor-pointer flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed px-6 py-10 text-center transition-colors',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
          isDragActive && !isDragReject && 'border-primary bg-primary/5',
          isDragReject && 'border-destructive bg-destructive/5',
          !isDragActive && 'border-border hover:border-primary/50 hover:bg-accent/50',
          (disabled || isUploading) && 'pointer-events-none opacity-60',
        )}
      >
        <input {...getInputProps()} aria-label="Upload resume file" />
        <span className="flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
          {isUploading ? (
            <Loader2 className="size-6 animate-spin" aria-hidden />
          ) : (
            <UploadCloud className="size-6" aria-hidden />
          )}
        </span>
        <div className="space-y-1">
          <p className="text-sm font-medium">
            {isUploading ? (
              'Uploading…'
            ) : isDragActive ? (
              'Drop your resume here'
            ) : (
              <>
                <span className="text-primary">Click to upload</span> or drag and
                drop
              </>
            )}
          </p>
          <p className="text-xs text-muted-foreground">
            PDF or DOCX · up to {formatBytes(MAX_RESUME_SIZE_BYTES, 0)}
          </p>
        </div>
      </div>

      {error && (
        <Alert variant="error" className="mt-3">
          {error}
        </Alert>
      )}
    </div>
  );
}
