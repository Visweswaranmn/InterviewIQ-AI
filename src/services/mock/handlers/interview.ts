import { http, HttpResponse, delay } from 'msw';
import type {
  CompleteInterviewRequest,
  InterviewSession,
  InterviewTurnRequest,
} from '@/types/interview';
import { env } from '@/lib/env';
import { createId } from '@/lib/utils';
import { AiGenerationError } from '@/services/ai';
import { runInterviewTurn } from '../interview/turn';
import { runInterviewSummary } from '../interview/summary';
import {
  interviewDb,
  toPublicInterview,
  type StoredInterview,
} from '../interview-db';
import { authenticate, errorResponse, unauthorized, url } from '../shared';

export const interviewHandlers = [
  // Generate the interviewer's next turn from the conversation so far.
  http.post(url('/interviews/turn'), async ({ request }) => {
    const userId = await authenticate(request);
    if (!userId) return unauthorized();

    const { config, messages } = (await request.json()) as InterviewTurnRequest;
    await delay(env.VITE_API_LATENCY_MS);

    try {
      const { content, generatedBy } = await runInterviewTurn(config, messages);
      return HttpResponse.json({ ...content, generatedBy });
    } catch (error) {
      if (error instanceof AiGenerationError) {
        return errorResponse(502, 'server_error', error.message);
      }
      throw error;
    }
  }),

  // Complete a session: generate a summary and persist it.
  http.post(url('/interviews'), async ({ request }) => {
    const userId = await authenticate(request);
    if (!userId) return unauthorized();

    const { config, messages, durationSec } =
      (await request.json()) as CompleteInterviewRequest;
    await delay(env.VITE_API_LATENCY_MS);

    try {
      const { content, generatedBy } = await runInterviewSummary(config, messages);
      const now = new Date();
      const startedAt = new Date(now.getTime() - durationSec * 1000).toISOString();
      const session: StoredInterview = {
        id: createId('int'),
        userId,
        config,
        messages,
        startedAt,
        completedAt: now.toISOString(),
        durationSec,
        summary: content,
        generatedBy,
      };
      await interviewDb.save(session);
      return HttpResponse.json(toPublicInterview(session), { status: 201 });
    } catch (error) {
      if (error instanceof AiGenerationError) {
        return errorResponse(502, 'server_error', error.message);
      }
      throw error;
    }
  }),

  http.get(url('/interviews'), async ({ request }) => {
    const userId = await authenticate(request);
    if (!userId) return unauthorized();
    const sessions = await interviewDb.listByUser(userId);
    return HttpResponse.json<InterviewSession[]>(sessions.map(toPublicInterview));
  }),

  http.get(url('/interviews/:id'), async ({ request, params }) => {
    const userId = await authenticate(request);
    if (!userId) return unauthorized();
    const id = params.id;
    const session = typeof id === 'string' ? await interviewDb.get(id) : undefined;
    if (!session || session.userId !== userId) {
      return errorResponse(404, 'not_found', 'Interview not found.');
    }
    return HttpResponse.json(toPublicInterview(session));
  }),
];
