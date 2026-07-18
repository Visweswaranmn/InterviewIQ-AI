import type { ResumeVersion } from '@/types/resume';
import { resumeApi } from '../api/resume-api';

/**
 * Fetch a version's original file and trigger a browser download. Uses a
 * transient object URL that's revoked once the download has kicked off.
 */
export async function downloadResumeVersion(
  resumeId: string,
  version: ResumeVersion,
): Promise<void> {
  const blob = await resumeApi.content(resumeId, version.id);
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = version.fileName;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}
