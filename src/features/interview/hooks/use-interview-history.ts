import { useQuery } from '@tanstack/react-query';
import { interviewApi } from '../api/interview-api';

export const interviewKeys = {
  all: ['interviews'] as const,
  detail: (id: string) => [...interviewKeys.all, id] as const,
};

/** List the user's completed interview sessions, newest first. */
export function useInterviewHistory() {
  return useQuery({
    queryKey: interviewKeys.all,
    queryFn: interviewApi.list,
  });
}

/** Load a single completed session for read-only review. */
export function useInterviewSession(id: string | undefined) {
  return useQuery({
    queryKey: interviewKeys.detail(id ?? 'unknown'),
    queryFn: () => interviewApi.get(id as string),
    enabled: Boolean(id),
  });
}
