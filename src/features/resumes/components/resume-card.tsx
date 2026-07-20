import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';
import {
  Download,
  Eye,
  FileText,
  Gauge,
  History,
  MoreVertical,
  Pencil,
  Sparkles,
  Star,
  Trash2,
  Upload,
} from 'lucide-react';
import type { Resume, ResumeVersion } from '@/types/resume';
import { paths } from '@/constants/routes';
import { getErrorMessage } from '@/services/api/errors';
import { cn, formatBytes } from '@/lib/utils';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button, buttonVariants } from '@/components/ui/button';
import {
  DropdownItem,
  DropdownMenu,
  DropdownSeparator,
} from '@/components/ui/dropdown-menu';
import { toast } from '@/store/toast-store';
import { useUpdateResume } from '../hooks/use-resume-mutations';
import { downloadResumeVersion } from '../lib/download';
import { FileTypeBadge } from './file-type-badge';

interface ResumeCardProps {
  resume: Resume;
  onPreview: (version: ResumeVersion) => void;
  onAddVersion: () => void;
  onHistory: () => void;
  onRename: () => void;
  onDelete: () => void;
}

/** Resolve the live version of a resume, falling back to the newest. */
function currentVersion(resume: Resume): ResumeVersion {
  return (
    resume.versions.find((v) => v.id === resume.currentVersionId) ??
    resume.versions[resume.versions.length - 1]!
  );
}

export function ResumeCard({
  resume,
  onPreview,
  onAddVersion,
  onHistory,
  onRename,
  onDelete,
}: ResumeCardProps) {
  const version = currentVersion(resume);
  const update = useUpdateResume();
  const navigate = useNavigate();
  const [isDownloading, setIsDownloading] = useState(false);

  const setPrimary = () => {
    update.mutate(
      { id: resume.id, body: { isPrimary: true } },
      {
        onSuccess: () => toast.success(`"${resume.name}" is now your primary resume`),
        onError: (error) =>
          toast.error('Could not update', {
            description: getErrorMessage(error),
          }),
      },
    );
  };

  const download = async () => {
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
    <Card className="flex flex-col p-5 transition-shadow hover:shadow-md">
      <div className="flex items-start gap-3">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <FileText className="size-5" aria-hidden />
        </span>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h3 className="truncate font-semibold" title={resume.name}>
              {resume.name}
            </h3>
            {resume.isPrimary && (
              <Badge variant="success" className="shrink-0">
                <Star className="size-3 fill-current" aria-hidden />
                Primary
              </Badge>
            )}
          </div>
          <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
            <FileTypeBadge type={version.fileType} />
            <span>{formatBytes(version.fileSize)}</span>
            <span aria-hidden>·</span>
            <span>
              {resume.versions.length} version
              {resume.versions.length === 1 ? '' : 's'}
            </span>
          </p>
        </div>

        <DropdownMenu
          trigger={
            <Button
              variant="ghost"
              size="icon"
              className="size-8 shrink-0"
              aria-label={`Actions for ${resume.name}`}
            >
              <MoreVertical />
            </Button>
          }
        >
          {(close) => (
            <>
              <DropdownItem
                icon={<Upload />}
                onSelect={() => {
                  close();
                  onAddVersion();
                }}
              >
                Upload new version
              </DropdownItem>
              <DropdownItem
                icon={<Gauge />}
                onSelect={() => {
                  close();
                  navigate(paths.atsScore(resume.id));
                }}
              >
                ATS score
              </DropdownItem>
              <DropdownItem
                icon={<History />}
                onSelect={() => {
                  close();
                  onHistory();
                }}
              >
                Version history
              </DropdownItem>
              <DropdownItem
                icon={<Star className={cn(resume.isPrimary && 'fill-current')} />}
                disabled={resume.isPrimary || update.isPending}
                onSelect={() => {
                  close();
                  setPrimary();
                }}
              >
                Set as primary
              </DropdownItem>
              <DropdownItem
                icon={<Pencil />}
                onSelect={() => {
                  close();
                  onRename();
                }}
              >
                Rename
              </DropdownItem>
              <DropdownSeparator />
              <DropdownItem
                icon={<Trash2 />}
                destructive
                onSelect={() => {
                  close();
                  onDelete();
                }}
              >
                Delete resume
              </DropdownItem>
            </>
          )}
        </DropdownMenu>
      </div>

      <p className="mt-4 text-xs text-muted-foreground">
        Updated {formatDistanceToNow(new Date(resume.updatedAt), { addSuffix: true })}
      </p>

      <div className="mt-4 flex gap-2 border-t pt-4">
        <Link
          to={paths.resumeAnalysis(resume.id)}
          className={buttonVariants({ size: 'sm', className: 'flex-1' })}
        >
          <Sparkles aria-hidden />
          Analyze
        </Link>
        <Button
          variant="outline"
          size="sm"
          onClick={() => onPreview(version)}
          aria-label="Preview resume"
        >
          <Eye aria-hidden />
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={download}
          disabled={isDownloading}
          aria-label="Download resume"
        >
          <Download aria-hidden />
        </Button>
      </div>
    </Card>
  );
}
