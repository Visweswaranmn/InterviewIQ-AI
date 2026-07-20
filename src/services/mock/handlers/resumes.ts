import { http, HttpResponse, delay } from 'msw';
import type { Resume, ResumeVersion, UpdateResumeRequest } from '@/types/resume';
import { env } from '@/lib/env';
import { createId } from '@/lib/utils';
import {
  MAX_RESUME_SIZE_BYTES,
  resumeTypeFromMime,
} from '@/features/resumes/constants';
import { extractResumeText } from '../extract-resume';
import { analysisDb } from '../analysis-db';
import { atsDb } from '../ats-db';
import {
  findVersion,
  resumeDb,
  toPublicResume,
  type StoredResume,
} from '../resume-db';
import { authenticate, errorResponse, unauthorized, url } from '../shared';

const MIME_BY_TYPE = {
  pdf: 'application/pdf',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
} as const;

/** Read and validate the uploaded file from a multipart request. */
async function readUpload(request: Request) {
  const formData = await request.formData();
  const file = formData.get('file');
  const name = formData.get('name');

  if (!(file instanceof File)) {
    return { error: errorResponse(400, 'bad_request', 'No file was uploaded.') };
  }

  const fileType = resumeTypeFromMime(file.type);
  if (!fileType) {
    return {
      error: errorResponse(
        422,
        'validation_error',
        'Unsupported file type. Upload a PDF or DOCX.',
      ),
    };
  }

  if (file.size > MAX_RESUME_SIZE_BYTES) {
    return {
      error: errorResponse(422, 'validation_error', 'File exceeds the 5 MB limit.'),
    };
  }

  return { file, fileType, name: typeof name === 'string' ? name : undefined };
}

/** Build a version record and persist its blob. */
async function createVersion(
  file: File,
  fileType: 'pdf' | 'docx',
  versionNumber: number,
): Promise<ResumeVersion> {
  const buffer = await file.arrayBuffer();
  const extractedText = await extractResumeText(buffer, fileType);
  const version: ResumeVersion = {
    id: createId('rev'),
    versionNumber,
    fileName: file.name,
    fileType,
    fileSize: file.size,
    uploadedAt: new Date().toISOString(),
    extractedText,
  };
  await resumeDb.putFile(version.id, new Blob([buffer], { type: file.type }));
  return version;
}

/** Look up a resume and confirm it belongs to the requesting user. */
async function getOwned(id: string | readonly string[] | undefined, userId: string) {
  if (typeof id !== 'string') return undefined;
  const resume = await resumeDb.getById(id);
  return resume && resume.userId === userId ? resume : undefined;
}

const notFound = () =>
  errorResponse(404, 'not_found', 'Resume not found.');

export const resumeHandlers = [
  http.get(url('/resumes'), async ({ request }) => {
    const userId = await authenticate(request);
    if (!userId) return unauthorized();
    await delay(env.VITE_API_LATENCY_MS);
    const resumes = await resumeDb.listByUser(userId);
    return HttpResponse.json<Resume[]>(resumes.map(toPublicResume));
  }),

  http.post(url('/resumes'), async ({ request }) => {
    const userId = await authenticate(request);
    if (!userId) return unauthorized();

    const upload = await readUpload(request);
    if ('error' in upload) return upload.error;
    await delay(env.VITE_API_LATENCY_MS);

    const version = await createVersion(upload.file, upload.fileType, 1);
    const existing = await resumeDb.listByUser(userId);
    const now = new Date().toISOString();

    const resume: StoredResume = {
      id: createId('res'),
      userId,
      name: upload.name?.trim() || stripExtension(upload.file.name),
      isPrimary: existing.length === 0, // first resume becomes the default
      createdAt: now,
      updatedAt: now,
      currentVersionId: version.id,
      versions: [version],
    };
    await resumeDb.save(resume);
    return HttpResponse.json(toPublicResume(resume), { status: 201 });
  }),

  http.get(url('/resumes/:id'), async ({ request, params }) => {
    const userId = await authenticate(request);
    if (!userId) return unauthorized();
    const resume = await getOwned(params.id, userId);
    if (!resume) return notFound();
    return HttpResponse.json(toPublicResume(resume));
  }),

  http.patch(url('/resumes/:id'), async ({ request, params }) => {
    const userId = await authenticate(request);
    if (!userId) return unauthorized();
    const resume = await getOwned(params.id, userId);
    if (!resume) return notFound();
    await delay(env.VITE_API_LATENCY_MS);

    const body = (await request.json()) as UpdateResumeRequest;
    const name = body.name?.trim();
    if (name !== undefined && name.length === 0) {
      return errorResponse(422, 'validation_error', 'Name cannot be empty.', {
        name: 'Enter a name for this resume.',
      });
    }

    const updated: StoredResume = {
      ...resume,
      name: name ?? resume.name,
      isPrimary: body.isPrimary ?? resume.isPrimary,
      updatedAt: new Date().toISOString(),
    };
    if (body.isPrimary) {
      await resumeDb.clearPrimaryExcept(userId, resume.id);
    }
    await resumeDb.save(updated);
    return HttpResponse.json(toPublicResume(updated));
  }),

  http.delete(url('/resumes/:id'), async ({ request, params }) => {
    const userId = await authenticate(request);
    if (!userId) return unauthorized();
    const resume = await getOwned(params.id, userId);
    if (!resume) return notFound();
    await delay(env.VITE_API_LATENCY_MS);

    await resumeDb.remove(resume);
    await Promise.all(
      resume.versions.flatMap((v) => [
        analysisDb.remove(v.id),
        atsDb.remove(v.id),
      ]),
    );

    // If we removed the primary resume, promote the most recent remaining one.
    if (resume.isPrimary) {
      const [next] = await resumeDb.listByUser(userId);
      if (next) await resumeDb.save({ ...next, isPrimary: true });
    }
    return new HttpResponse(null, { status: 204 });
  }),

  http.post(url('/resumes/:id/versions'), async ({ request, params }) => {
    const userId = await authenticate(request);
    if (!userId) return unauthorized();
    const resume = await getOwned(params.id, userId);
    if (!resume) return notFound();

    const upload = await readUpload(request);
    if ('error' in upload) return upload.error;
    await delay(env.VITE_API_LATENCY_MS);

    const nextNumber =
      Math.max(...resume.versions.map((v) => v.versionNumber)) + 1;
    const version = await createVersion(upload.file, upload.fileType, nextNumber);
    const updated: StoredResume = {
      ...resume,
      currentVersionId: version.id,
      updatedAt: new Date().toISOString(),
      versions: [...resume.versions, version],
    };
    await resumeDb.save(updated);
    return HttpResponse.json(toPublicResume(updated), { status: 201 });
  }),

  http.post(
    url('/resumes/:id/versions/:versionId/restore'),
    async ({ request, params }) => {
      const userId = await authenticate(request);
      if (!userId) return unauthorized();
      const resume = await getOwned(params.id, userId);
      if (!resume) return notFound();

      const version =
        typeof params.versionId === 'string' &&
        findVersion(resume, params.versionId);
      if (!version) return notFound();
      await delay(env.VITE_API_LATENCY_MS);

      const updated: StoredResume = {
        ...resume,
        currentVersionId: version.id,
        updatedAt: new Date().toISOString(),
      };
      await resumeDb.save(updated);
      return HttpResponse.json(toPublicResume(updated));
    },
  ),

  http.delete(
    url('/resumes/:id/versions/:versionId'),
    async ({ request, params }) => {
      const userId = await authenticate(request);
      if (!userId) return unauthorized();
      const resume = await getOwned(params.id, userId);
      if (!resume) return notFound();

      if (resume.versions.length <= 1) {
        return errorResponse(
          422,
          'validation_error',
          "Can't delete the only version. Delete the resume instead.",
        );
      }
      const versionId = params.versionId;
      if (typeof versionId !== 'string' || !findVersion(resume, versionId)) {
        return notFound();
      }
      await delay(env.VITE_API_LATENCY_MS);

      await resumeDb.deleteFile(versionId);
      await analysisDb.remove(versionId);
      await atsDb.remove(versionId);
      const versions = resume.versions.filter((v) => v.id !== versionId);
      // If the current version was deleted, fall back to the newest remaining.
      const currentVersionId =
        resume.currentVersionId === versionId
          ? versions[versions.length - 1]!.id
          : resume.currentVersionId;

      const updated: StoredResume = {
        ...resume,
        versions,
        currentVersionId,
        updatedAt: new Date().toISOString(),
      };
      await resumeDb.save(updated);
      return HttpResponse.json(toPublicResume(updated));
    },
  ),

  http.get(
    url('/resumes/:id/versions/:versionId/content'),
    async ({ request, params }) => {
      const userId = await authenticate(request);
      if (!userId) return unauthorized();
      const resume = await getOwned(params.id, userId);
      if (!resume) return notFound();

      const version =
        typeof params.versionId === 'string' &&
        findVersion(resume, params.versionId);
      if (!version) return notFound();

      const blob = await resumeDb.getFile(version.id);
      if (!blob) return notFound();

      return new HttpResponse(blob, {
        status: 200,
        headers: {
          'Content-Type': MIME_BY_TYPE[version.fileType],
          'Content-Disposition': `inline; filename="${version.fileName}"`,
        },
      });
    },
  ),
];

function stripExtension(fileName: string): string {
  return fileName.replace(/\.[^.]+$/, '') || fileName;
}
