import { useQuery } from '@tanstack/react-query';
import { resumeApi } from '../api/resume-api';

/** Centralized query keys so mutations can invalidate precisely. */
export const resumeKeys = {
  all: ['resumes'] as const,
  list: () => [...resumeKeys.all, 'list'] as const,
  detail: (id: string) => [...resumeKeys.all, 'detail', id] as const,
};

export function useResumes() {
  return useQuery({
    queryKey: resumeKeys.list(),
    queryFn: resumeApi.list,
  });
}

export function useResume(id: string | undefined) {
  return useQuery({
    queryKey: resumeKeys.detail(id ?? 'unknown'),
    queryFn: () => resumeApi.get(id as string),
    enabled: Boolean(id),
  });
}
