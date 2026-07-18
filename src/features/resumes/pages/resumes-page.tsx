import { useState } from 'react';
import { Plus, RotateCcw } from 'lucide-react';
import type { Resume, ResumeVersion } from '@/types/resume';
import { getErrorMessage } from '@/services/api/errors';
import { Container } from '@/components/ui/container';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { PageHeader } from '@/components/layout/page-header';
import { toast } from '@/store/toast-store';
import { useResumes } from '../hooks/use-resumes';
import {
  useAddVersion,
  useDeleteResume,
  useUploadResume,
} from '../hooks/use-resume-mutations';
import { ResumeCard } from '../components/resume-card';
import { ResumesEmptyState } from '../components/resumes-empty-state';
import { ResumeUploadModal } from '../components/resume-upload-modal';
import { ResumePreviewModal } from '../components/resume-preview-modal';
import { VersionHistoryModal } from '../components/version-history-modal';
import { RenameResumeModal } from '../components/rename-resume-modal';

type PreviewTarget = { resume: Resume; version: ResumeVersion };

export function ResumesPage() {
  const { data: resumes, isLoading, isError, refetch } = useResumes();
  const uploadResume = useUploadResume();
  const addVersion = useAddVersion();
  const deleteResume = useDeleteResume();

  const [uploadOpen, setUploadOpen] = useState(false);
  const [addVersionFor, setAddVersionFor] = useState<Resume | null>(null);
  const [historyFor, setHistoryFor] = useState<Resume | null>(null);
  const [renameFor, setRenameFor] = useState<Resume | null>(null);
  const [deleteFor, setDeleteFor] = useState<Resume | null>(null);
  const [preview, setPreview] = useState<PreviewTarget | null>(null);

  const createResume = async (file: File) => {
    await uploadResume.mutateAsync({ file });
    toast.success('Resume uploaded', { description: file.name });
  };

  const confirmDelete = () => {
    if (!deleteFor) return;
    const name = deleteFor.name;
    deleteResume.mutate(deleteFor.id, {
      onSuccess: () => {
        toast.success('Resume deleted', { description: name });
        setDeleteFor(null);
      },
      onError: (error) =>
        toast.error('Could not delete resume', {
          description: getErrorMessage(error),
        }),
    });
  };

  // Keep open modals pointed at fresh data after mutations refetch the list.
  const live = (resume: Resume | null) =>
    resume ? (resumes?.find((r) => r.id === resume.id) ?? null) : null;

  return (
    <>
      <title>Resumes · InterviewIQ AI</title>

      <PageHeader
        title="Resumes"
        description="Upload, preview, and manage the resumes you'll analyze and interview with."
        actions={
          resumes && resumes.length > 0 ? (
            <Button onClick={() => setUploadOpen(true)}>
              <Plus aria-hidden />
              Upload resume
            </Button>
          ) : undefined
        }
      />

      <Container className="py-8">
        {isLoading ? (
          <ResumeGridSkeleton />
        ) : isError ? (
          <ResumesError onRetry={() => refetch()} />
        ) : resumes && resumes.length === 0 ? (
          <ResumesEmptyState
            onFileAccepted={createResume}
            isUploading={uploadResume.isPending}
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {resumes?.map((resume) => (
              <ResumeCard
                key={resume.id}
                resume={resume}
                onPreview={(version) => setPreview({ resume, version })}
                onAddVersion={() => setAddVersionFor(resume)}
                onHistory={() => setHistoryFor(resume)}
                onRename={() => setRenameFor(resume)}
                onDelete={() => setDeleteFor(resume)}
              />
            ))}
          </div>
        )}
      </Container>

      {/* Create a new resume */}
      <ResumeUploadModal
        open={uploadOpen}
        onClose={() => setUploadOpen(false)}
        title="Upload a resume"
        description="Add a new resume as a separate document."
        onUpload={createResume}
      />

      {/* Upload a new version of an existing resume */}
      {addVersionFor && (
        <ResumeUploadModal
          open
          onClose={() => setAddVersionFor(null)}
          title={`New version of "${addVersionFor.name}"`}
          description="Uploading replaces the live version; earlier ones stay in history."
          onUpload={async (file) => {
            await addVersion.mutateAsync({ id: addVersionFor.id, file });
            toast.success('New version uploaded', { description: file.name });
          }}
        />
      )}

      {historyFor && live(historyFor) && (
        <VersionHistoryModal
          open
          onClose={() => setHistoryFor(null)}
          resume={live(historyFor)!}
          onPreview={(version) => {
            setPreview({ resume: live(historyFor)!, version });
            setHistoryFor(null);
          }}
        />
      )}

      {renameFor && (
        <RenameResumeModal
          open
          onClose={() => setRenameFor(null)}
          resume={renameFor}
        />
      )}

      {preview && (
        <ResumePreviewModal
          open
          onClose={() => setPreview(null)}
          resume={preview.resume}
          version={preview.version}
        />
      )}

      <ConfirmDialog
        open={Boolean(deleteFor)}
        onClose={() => setDeleteFor(null)}
        onConfirm={confirmDelete}
        title="Delete resume?"
        description={
          <>
            This permanently deletes <strong>{deleteFor?.name}</strong> and all of
            its versions. This can't be undone.
          </>
        }
        confirmLabel="Delete"
        destructive
        isLoading={deleteResume.isPending}
      />
    </>
  );
}

function ResumeGridSkeleton() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 6 }).map((_, i) => (
        <Card key={i} className="p-5">
          <div className="flex items-start gap-3">
            <Skeleton className="size-11 rounded-lg" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-3 w-40" />
            </div>
          </div>
          <Skeleton className="mt-4 h-3 w-24" />
          <Skeleton className="mt-4 h-9 w-full rounded-md" />
        </Card>
      ))}
    </div>
  );
}

function ResumesError({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center gap-4 py-16 text-center">
      <p className="text-muted-foreground">
        We couldn't load your resumes. Please try again.
      </p>
      <Button variant="outline" onClick={onRetry}>
        <RotateCcw aria-hidden />
        Retry
      </Button>
    </div>
  );
}
