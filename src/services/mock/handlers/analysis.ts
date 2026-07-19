import { http, HttpResponse } from 'msw';
import type { ResumeAnalysis } from '@/types/analysis';
import { createId } from '@/lib/utils';
import { AiGenerationError } from '@/services/ai';
import { analysisDb } from '../analysis-db';
import { runResumeAnalysis } from '../analyze';
import { findVersion, resumeDb } from '../resume-db';
import { authenticate, errorResponse, unauthorized, url } from '../shared';

/** Load a resume the requesting user owns, or null. */
async function getOwned(id: string | readonly string[] | undefined, userId: string) {
  if (typeof id !== 'string') return undefined;
  const resume = await resumeDb.getById(id);
  return resume && resume.userId === userId ? resume : undefined;
}

const notFound = () => errorResponse(404, 'not_found', 'Resume not found.');

export const analysisHandlers = [
  // Fetch the stored analysis for the resume's current version, if any.
  http.get(url('/resumes/:id/analysis'), async ({ request, params }) => {
    const userId = await authenticate(request);
    if (!userId) return unauthorized();
    const resume = await getOwned(params.id, userId);
    if (!resume) return notFound();

    const analysis = await analysisDb.getByVersion(resume.currentVersionId);
    if (!analysis) {
      return errorResponse(404, 'not_found', 'No analysis yet for this version.');
    }
    return HttpResponse.json(analysis);
  }),

  // Run (or re-run) analysis for the resume's current version.
  http.post(url('/resumes/:id/analysis'), async ({ request, params }) => {
    const userId = await authenticate(request);
    if (!userId) return unauthorized();
    const resume = await getOwned(params.id, userId);
    if (!resume) return notFound();

    const version = findVersion(resume, resume.currentVersionId);
    if (!version) return notFound();

    try {
      const { content, generatedBy } = await runResumeAnalysis(
        version.extractedText,
      );
      const analysis: ResumeAnalysis = {
        ...content,
        id: createId('anl'),
        resumeId: resume.id,
        versionId: version.id,
        createdAt: new Date().toISOString(),
        generatedBy,
      };
      await analysisDb.save(analysis);
      return HttpResponse.json(analysis, { status: 201 });
    } catch (error) {
      if (error instanceof AiGenerationError) {
        return errorResponse(502, 'server_error', error.message);
      }
      throw error;
    }
  }),
];
