import { useQuery } from '@tanstack/react-query';
import { interviewApi } from '../api/interview-api';

export const interviewKeys = {
  all: ['interviews'] as const,
  detail: (id: string) => [...interviewKeys.all, id] as const,
};

// The user's completed sessions, newest first.
export function useInterviewHistory() {
  return useQuery({
    queryKey: interviewKeys.all,
    queryFn: interviewApi.list,
  });
}

// One completed session, for the read-only review screen.
export function useInterviewSession(id: string | undefined) {
  return useQuery({
    queryKey: interviewKeys.detail(id ?? 'unknown'),
    queryFn: () => interviewApi.get(id as string),
    enabled: Boolean(id),
  });
}
