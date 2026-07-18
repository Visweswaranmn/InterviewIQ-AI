import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { resumeApi } from '../api/resume-api';
import { resumeKeys } from './use-resumes';

/**
 * Fetches a version's file blob and exposes a transient object URL for it,
 * revoking the URL when the blob changes or the component unmounts. Used for
 * in-app PDF previews.
 */
export function useResumeBlobUrl(
  resumeId: string,
  versionId: string,
  enabled = true,
) {
  const query = useQuery({
    queryKey: [...resumeKeys.detail(resumeId), 'content', versionId],
    queryFn: () => resumeApi.content(resumeId, versionId),
    enabled,
    staleTime: Infinity,
  });

  const [url, setUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!query.data) {
      setUrl(null);
      return;
    }
    const objectUrl = URL.createObjectURL(query.data);
    setUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [query.data]);

  return { url, isLoading: query.isLoading, isError: query.isError };
}
