import { useState } from 'react';
import { format } from 'date-fns';
import { Download, Eye, RotateCcw, Trash2 } from 'lucide-react';
import type { Resume, ResumeVersion } from '@/types/resume';
import { getErrorMessage } from '@/services/api/errors';
import { cn, formatBytes } from '@/lib/utils';
import { Modal } from '@/components/ui/modal';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { toast } from '@/store/toast-store';
import {
  useDeleteVersion,
  useRestoreVersion,
} from '../hooks/use-resume-mutations';
import { downloadResumeVersion } from '../lib/download';
import { FileTypeBadge } from './file-type-badge';

interface VersionHistoryModalProps {
  open: boolean;
  onClose: () => void;
  resume: Resume;
  onPreview: (version: ResumeVersion) => void;
}

/** Lists a resume's versions with restore, download, preview, and delete. */
export function VersionHistoryModal({
  open,
  onClose,
  resume,
  onPreview,
}: VersionHistoryModalProps) {
  const versions = [...resume.versions].sort(
    (a, b) => b.versionNumber - a.versionNumber,
  );
  const canDelete = resume.versions.length > 1;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Version history"
      description={`${resume.name} · ${resume.versions.length} version${resume.versions.length === 1 ? '' : 's'}`}
      size="lg"
    >
      <ul className="divide-y divide-border">
        {versions.map((version) => (
          <VersionRow
            key={version.id}
            resume={resume}
            version={version}
            isCurrent={version.id === resume.currentVersionId}
            canDelete={canDelete}
            onPreview={() => onPreview(version)}
          />
        ))}
      </ul>
    </Modal>
  );
}

function VersionRow({
  resume,
  version,
  isCurrent,
  canDelete,
  onPreview,
}: {
  resume: Resume;
  version: ResumeVersion;
  isCurrent: boolean;
  canDelete: boolean;
  onPreview: () => void;
}) {
  const restore = useRestoreVersion();
  const deleteVersion = useDeleteVersion();
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);

  const handleRestore = () => {
    restore.mutate(
      { id: resume.id, versionId: version.id },
      {
        onSuccess: () => toast.success(`Restored version ${version.versionNumber}`),
        onError: (error) =>
          toast.error('Could not restore version', {
            description: getErrorMessage(error),
          }),
      },
    );
  };

  const handleDelete = () => {
    deleteVersion.mutate(
      { id: resume.id, versionId: version.id },
      {
        onSuccess: () => toast.success(`Deleted version ${version.versionNumber}`),
        onError: (error) =>
          toast.error('Could not delete version', {
            description: getErrorMessage(error),
          }),
      },
    );
  };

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
    <li className="flex items-center gap-4 py-3">
      <span
        className={cn(
          'flex size-9 shrink-0 items-center justify-center rounded-full text-sm font-semibold',
          isCurrent ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground',
        )}
      >
        v{version.versionNumber}
      </span>

      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <p className="truncate text-sm font-medium">{version.fileName}</p>
          {isCurrent && <Badge variant="success">Current</Badge>}
        </div>
        <p className="mt-0.5 flex items-center gap-2 text-xs text-muted-foreground">
          <FileTypeBadge type={version.fileType} />
          {formatBytes(version.fileSize)} ·{' '}
          {format(new Date(version.uploadedAt), 'MMM d, yyyy · h:mm a')}
        </p>
      </div>

      {confirmingDelete ? (
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground">Delete?</span>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setConfirmingDelete(false)}
          >
            Cancel
          </Button>
          <Button
            variant="destructive"
            size="sm"
            onClick={handleDelete}
            isLoading={deleteVersion.isPending}
          >
            Delete
          </Button>
        </div>
      ) : (
        <div className="flex items-center gap-1">
          <IconButton label="Preview" onClick={onPreview}>
            <Eye />
          </IconButton>
          <IconButton
            label="Download"
            onClick={handleDownload}
            disabled={isDownloading}
          >
            <Download />
          </IconButton>
          {!isCurrent && (
            <IconButton
              label={`Restore version ${version.versionNumber}`}
              onClick={handleRestore}
              disabled={restore.isPending}
            >
              <RotateCcw />
            </IconButton>
          )}
          {canDelete && (
            <IconButton
              label={`Delete version ${version.versionNumber}`}
              destructive
              onClick={() => setConfirmingDelete(true)}
            >
              <Trash2 />
            </IconButton>
          )}
        </div>
      )}
    </li>
  );
}

function IconButton({
  label,
  onClick,
  disabled,
  destructive,
  children,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  destructive?: boolean;
  children: React.ReactNode;
}) {
  return (
    <Button
      variant="ghost"
      size="icon"
      className={cn('size-8', destructive && 'text-destructive hover:bg-destructive/10')}
      aria-label={label}
      title={label}
      onClick={onClick}
      disabled={disabled}
    >
      {children}
    </Button>
  );
}
