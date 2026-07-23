import type { ResumeFileType } from '@/types/resume';

// Resumes are tiny; the cap is really just there to stop abuse.
export const MAX_RESUME_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

// MIME → extensions, in the shape react-dropzone wants for its accept prop.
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

// Map a browser MIME type to our own file-type tag, or null if we don't take it.
export function resumeTypeFromMime(mime: string): ResumeFileType | null {
  return MIME_TO_TYPE[mime] ?? null;
}
