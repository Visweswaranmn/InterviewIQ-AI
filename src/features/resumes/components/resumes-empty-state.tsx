import { FileText } from 'lucide-react';
import { ResumeDropzone } from './resume-dropzone';

interface ResumesEmptyStateProps {
  onFileAccepted: (file: File) => void;
  isUploading: boolean;
}

/** First-run state: a welcoming prompt with an inline upload dropzone. */
export function ResumesEmptyState({
  onFileAccepted,
  isUploading,
}: ResumesEmptyStateProps) {
  return (
    <div className="mx-auto max-w-xl py-8 text-center">
      <span className="mx-auto mb-5 flex size-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
        <FileText className="size-8" aria-hidden />
      </span>
      <h2 className="text-xl font-semibold">Add your first resume</h2>
      <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
        Upload a PDF or DOCX to get started. You can analyze it, track versions,
        and use it as the basis for AI mock interviews.
      </p>
      <ResumeDropzone
        className="mt-6 text-left"
        onFileAccepted={onFileAccepted}
        isUploading={isUploading}
      />
    </div>
  );
}
