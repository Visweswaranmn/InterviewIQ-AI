import { FileText } from 'lucide-react';
import type { ResumeFileType } from '@/types/resume';
import { cn } from '@/lib/utils';

const STYLES: Record<ResumeFileType, string> = {
  pdf: 'bg-destructive/10 text-destructive',
  docx: 'bg-primary/10 text-primary',
};

/** Small colored badge indicating a resume's file format. */
export function FileTypeBadge({
  type,
  className,
}: {
  type: ResumeFileType;
  className?: string;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-semibold uppercase',
        STYLES[type],
        className,
      )}
    >
      <FileText className="size-3" aria-hidden />
      {type}
    </span>
  );
}
