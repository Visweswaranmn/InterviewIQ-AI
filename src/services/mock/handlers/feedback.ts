import { http, HttpResponse } from 'msw';
import type { InterviewFeedback } from '@/types/feedback';
import { createId } from '@/lib/utils';
import { AiGenerationError } from '@/services/ai';
import { feedbackDb } from '../feedback-db';
import { runInterviewFeedback } from '../feedback';
import { interviewDb } from '../interview-db';
import { authenticate, errorResponse, unauthorized, url } from '../shared';

/** Load a session the requesting user owns, or null. */
async function getOwnedSession(
  id: string | readonly string[] | undefined,
  userId: string,
) {
  if (typeof id !== 'string') return undefined;
  const session = await interviewDb.get(id);
  return session && session.userId === userId ? session : undefined;
}

const notFound = () => errorResponse(404, 'not_found', 'Interview not found.');

export const feedbackHandlers = [
  // Stored feedback for a session, if any.
  http.get(url('/interviews/:id/feedback'), async ({ request, params }) => {
    const userId = await authenticate(request);
    if (!userId) return unauthorized();
    const session = await getOwnedSession(params.id, userId);
    if (!session) return notFound();

    const feedback = await feedbackDb.getBySession(session.id);
    if (!feedback) {
      return errorResponse(404, 'not_found', 'No feedback yet for this session.');
    }
    return HttpResponse.json(feedback);
  }),

  // Generate (or re-generate) detailed feedback for a session.
  http.post(url('/interviews/:id/feedback'), async ({ request, params }) => {
    const userId = await authenticate(request);
    if (!userId) return unauthorized();
    const session = await getOwnedSession(params.id, userId);
    if (!session) return notFound();

    try {
      const { content, generatedBy } = await runInterviewFeedback(
        session.config,
        session.messages,
      );
      const feedback: InterviewFeedback = {
        ...content,
        id: createId('fb'),
        sessionId: session.id,
        createdAt: new Date().toISOString(),
        generatedBy,
      };
      await feedbackDb.save(feedback);
      return HttpResponse.json(feedback, { status: 201 });
    } catch (error) {
      if (error instanceof AiGenerationError) {
        return errorResponse(502, 'server_error', error.message);
      }
      throw error;
    }
  }),
];
