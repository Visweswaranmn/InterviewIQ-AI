import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { Resume, UpdateResumeRequest } from '@/types/resume';
import type { ApiError } from '@/services/api/errors';
import { resumeApi } from '../api/resume-api';
import { resumeKeys } from './use-resumes';

/** Refetch resume lists/details after any change. */
function useInvalidateResumes() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: resumeKeys.all });
}

export function useUploadResume() {
  const invalidate = useInvalidateResumes();
  return useMutation<Resume, ApiError, { file: File; name?: string }>({
    mutationFn: ({ file, name }) => resumeApi.upload(file, name),
    onSuccess: invalidate,
  });
}

export function useAddVersion() {
  const invalidate = useInvalidateResumes();
  return useMutation<Resume, ApiError, { id: string; file: File }>({
    mutationFn: ({ id, file }) => resumeApi.addVersion(id, file),
    onSuccess: invalidate,
  });
}

export function useUpdateResume() {
  const invalidate = useInvalidateResumes();
  return useMutation<Resume, ApiError, { id: string; body: UpdateResumeRequest }>(
    {
      mutationFn: ({ id, body }) => resumeApi.update(id, body),
      onSuccess: invalidate,
    },
  );
}

export function useDeleteResume() {
  const invalidate = useInvalidateResumes();
  return useMutation<void, ApiError, string>({
    mutationFn: (id) => resumeApi.remove(id),
    onSuccess: invalidate,
  });
}

export function useRestoreVersion() {
  const invalidate = useInvalidateResumes();
  return useMutation<Resume, ApiError, { id: string; versionId: string }>({
    mutationFn: ({ id, versionId }) => resumeApi.restoreVersion(id, versionId),
    onSuccess: invalidate,
  });
}

export function useDeleteVersion() {
  const invalidate = useInvalidateResumes();
  return useMutation<Resume, ApiError, { id: string; versionId: string }>({
    mutationFn: ({ id, versionId }) => resumeApi.deleteVersion(id, versionId),
    onSuccess: invalidate,
  });
}
