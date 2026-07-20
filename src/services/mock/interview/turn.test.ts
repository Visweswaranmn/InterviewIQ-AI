import { describe, expect, it } from 'vitest';
import type { ChatMessage, InterviewConfig } from '@/types/interview';
import { interviewTurnHeuristic, interviewTurnSchema } from './turn';

const config: InterviewConfig = {
  role: 'Frontend Engineer',
  experienceLevel: 'mid',
  focus: ['behavioral', 'technical'],
  questionCount: 3,
};

let counter = 0;
function msg(role: ChatMessage['role'], content = 'x'): ChatMessage {
  counter += 1;
  return { id: `m${counter}`, role, content, at: new Date().toISOString() };
}

/** Build a transcript with `n` completed interviewer/candidate exchanges. */
function transcript(exchanges: number): ChatMessage[] {
  const messages: ChatMessage[] = [];
  for (let i = 0; i < exchanges; i += 1) {
    messages.push(msg('interviewer'), msg('candidate'));
  }
  return messages;
}

describe('interviewTurnHeuristic', () => {
  it('greets and asks the first question when the transcript is empty', () => {
    const turn = interviewTurnHeuristic(config, []);
    expect(turn.isFinal).toBe(false);
    expect(turn.reply).toMatch(/Hi!/);
    expect(() => interviewTurnSchema.parse(turn)).not.toThrow();
  });

  it('asks follow-up questions until the planned count is reached', () => {
    const afterOne = interviewTurnHeuristic(config, transcript(1));
    expect(afterOne.isFinal).toBe(false);
    expect(afterOne.reply).not.toMatch(/Hi!/);
  });

  it('ends the interview after the planned number of questions', () => {
    const turn = interviewTurnHeuristic(config, transcript(3));
    expect(turn.isFinal).toBe(true);
    expect(turn.reply.toLowerCase()).toContain('summary');
  });

  it('is deterministic for the same transcript length', () => {
    expect(interviewTurnHeuristic(config, transcript(1))).toEqual(
      interviewTurnHeuristic(config, transcript(1)),
    );
  });

  it('asks different questions at different points', () => {
    const first = interviewTurnHeuristic(config, []);
    const second = interviewTurnHeuristic(config, transcript(1));
    expect(first.reply).not.toEqual(second.reply);
  });
});
