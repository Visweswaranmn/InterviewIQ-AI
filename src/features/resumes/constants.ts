import type { ResumeFileType } from '@/types/resume';

/** Maximum accepted upload size. Resumes are small; this guards against misuse. */
export const MAX_RESUME_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

/** MIME types accepted by the dropzone, mapped to extensions for react-dropzone. */
export const ACCEPTED_RESUME_TYPES: Record<string, string[]> = {
  'application/pdf': ['.pdf'],
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': [
    '.docx',
  ],
};

const MIME_TO_TYPE: Record<string, ResumeFileType> = {
  'application/pdf': 'pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document':
    'docx',
};

/** Resolve our internal file-type tag from a browser MIME type, if supported. */
export function resumeTypeFromMime(mime: string): ResumeFileType | null {
  return MIME_TO_TYPE[mime] ?? null;
}
