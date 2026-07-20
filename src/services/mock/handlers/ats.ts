import { http, HttpResponse } from 'msw';
import type { AtsScore, GenerateAtsRequest } from '@/types/ats';
import { createId } from '@/lib/utils';
import { AiGenerationError } from '@/services/ai';
import { atsDb } from '../ats-db';
import { runAtsScore } from '../ats';
import { findVersion, resumeDb } from '../resume-db';
import { authenticate, errorResponse, unauthorized, url } from '../shared';

async function getOwned(id: string | readonly string[] | undefined, userId: string) {
  if (typeof id !== 'string') return undefined;
  const resume = await resumeDb.getById(id);
  return resume && resume.userId === userId ? resume : undefined;
}

const notFound = () => errorResponse(404, 'not_found', 'Resume not found.');

export const atsHandlers = [
  // Stored ATS score for the current version, if any.
  http.get(url('/resumes/:id/ats'), async ({ request, params }) => {
    const userId = await authenticate(request);
    if (!userId) return unauthorized();
    const resume = await getOwned(params.id, userId);
    if (!resume) return notFound();

    const score = await atsDb.getByVersion(resume.currentVersionId);
    if (!score) {
      return errorResponse(404, 'not_found', 'No ATS score yet for this version.');
    }
    return HttpResponse.json(score);
  }),

  // Generate (or re-generate) an ATS score, optionally against a job description.
  http.post(url('/resumes/:id/ats'), async ({ request, params }) => {
    const userId = await authenticate(request);
    if (!userId) return unauthorized();
    const resume = await getOwned(params.id, userId);
    if (!resume) return notFound();

    const version = findVersion(resume, resume.currentVersionId);
    if (!version) return notFound();

    const body = (await request.json().catch(() => ({}))) as GenerateAtsRequest;

    try {
      const { content, generatedBy } = await runAtsScore(
        version.extractedText,
        body.jobDescription,
      );
      const score: AtsScore = {
        ...content,
        id: createId('ats'),
        resumeId: resume.id,
        versionId: version.id,
        createdAt: new Date().toISOString(),
        generatedBy,
        hasJobDescription: Boolean(body.jobDescription?.trim()),
      };
      await atsDb.save(score);
      return HttpResponse.json(score, { status: 201 });
    } catch (error) {
      if (error instanceof AiGenerationError) {
        return errorResponse(502, 'server_error', error.message);
      }
      throw error;
    }
  }),

  // Toggle a checklist item's completion state.
  http.patch(url('/resumes/:id/ats/checklist'), async ({ request, params }) => {
    const userId = await authenticate(request);
    if (!userId) return unauthorized();
    const resume = await getOwned(params.id, userId);
    if (!resume) return notFound();

    const { itemId, done } = (await request.json()) as {
      itemId: string;
      done: boolean;
    };
    const updated = await atsDb.toggleChecklistItem(
      resume.currentVersionId,
      itemId,
      done,
    );
    if (!updated) {
      return errorResponse(404, 'not_found', 'No ATS score to update.');
    }
    return HttpResponse.json(updated);
  }),
];
