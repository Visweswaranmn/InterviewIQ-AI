import { useState } from 'react';
import { format } from 'date-fns';
import { Download, FileWarning } from 'lucide-react';
import type { Resume, ResumeVersion } from '@/types/resume';
import { getErrorMessage } from '@/services/api/errors';
import { Modal } from '@/components/ui/modal';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from '@/store/toast-store';
import { useResumeBlobUrl } from '../hooks/use-resume-blob-url';
import { downloadResumeVersion } from '../lib/download';
import { FileTypeBadge } from './file-type-badge';

interface ResumePreviewModalProps {
  open: boolean;
  onClose: () => void;
  resume: Resume;
  version: ResumeVersion;
}

/**
 * Previews a resume version: the browser's native viewer for PDFs, and the
 * extracted-text reader for DOCX (which browsers can't render inline).
 */
export function ResumePreviewModal({
  open,
  onClose,
  resume,
  version,
}: ResumePreviewModalProps) {
  const [isDownloading, setIsDownloading] = useState(false);

  const handleDownload = async () => {
    setIsDownloading(true);
    try {
      await downloadResumeVersion(resume.id, version);
    } catch (error) {
      toast.error('Download failed', { description: getErrorMessage(error) });
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={resume.name}
      description={`${version.fileName} · v${version.versionNumber} · uploaded ${format(
        new Date(version.uploadedAt),
        'MMM d, yyyy',
      )}`}
      size="xl"
      footer={
        <>
          <FileTypeBadge type={version.fileType} className="mr-auto" />
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
          <Button onClick={handleDownload} isLoading={isDownloading}>
            <Download aria-hidden />
            Download
          </Button>
        </>
      }
    >
      {version.fileType === 'pdf' ? (
        <PdfPreview resumeId={resume.id} versionId={version.id} open={open} />
      ) : (
        <TextPreview text={version.extractedText} />
      )}
    </Modal>
  );
}

function PdfPreview({
  resumeId,
  versionId,
  open,
}: {
  resumeId: string;
  versionId: string;
  open: boolean;
}) {
  const { url, isLoading, isError } = useResumeBlobUrl(resumeId, versionId, open);

  if (isLoading) return <Skeleton className="h-[70vh] w-full rounded-lg" />;
  if (isError || !url) return <PreviewError />;

  return (
    <iframe
      src={url}
      title="Resume preview"
      className="h-[70vh] w-full rounded-lg border bg-white"
    />
  );
}

function TextPreview({ text }: { text: string }) {
  if (!text.trim()) return <PreviewError />;
  return (
    <div className="space-y-3">
      <p className="text-xs text-muted-foreground">
        Showing extracted text. Download the file to view its original
        formatting.
      </p>
      <pre className="max-h-[70vh] overflow-auto whitespace-pre-wrap rounded-lg border bg-muted/30 p-4 font-sans text-sm leading-relaxed text-foreground">
        {text}
      </pre>
    </div>
  );
}

function PreviewError() {
  return (
    <div className="flex h-64 flex-col items-center justify-center gap-3 text-center text-muted-foreground">
      <FileWarning className="size-8" aria-hidden />
      <p className="text-sm">
        We couldn't render a preview. Try downloading the file instead.
      </p>
    </div>
  );
}
