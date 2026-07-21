import { useCallback } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import type {
  ChatMessage,
  ChatRole,
  InterviewConfig,
} from '@/types/interview';
import { createId } from '@/lib/utils';
import { getErrorMessage } from '@/services/api/errors';
import { toast } from '@/store/toast-store';
import { analyticsSummaryKey } from '@/features/dashboard/hooks/use-analytics-summary';
import { notificationsKey } from '@/features/notifications/hooks/use-notifications';
import { interviewApi } from '../api/interview-api';
import { useInterviewStore } from '../store/interview-store';
import { interviewKeys } from './use-interview-history';

function message(role: ChatRole, content: string): ChatMessage {
  return { id: createId('msg'), role, content, at: new Date().toISOString() };
}

/**
 * Drives the interview conversation: requesting interviewer turns, appending
 * messages, and completing the session (which generates and persists a summary).
 */
export function useInterview() {
  const store = useInterviewStore();
  const queryClient = useQueryClient();
  const turnMutation = useMutation({
    mutationFn: (vars: { config: InterviewConfig; messages: ChatMessage[] }) =>
      interviewApi.turn(vars.config, vars.messages),
  });
  const completeMutation = useMutation({
    mutationFn: (vars: {
      config: InterviewConfig;
      messages: ChatMessage[];
      durationSec: number;
    }) => interviewApi.complete(vars.config, vars.messages, vars.durationSec),
  });

  const complete = useCallback(async () => {
    const { config, messages, startedAt } = useInterviewStore.getState();
    if (!config || !startedAt) return;
    useInterviewStore.getState().setSummarizing();
    const durationSec = Math.round((Date.now() - startedAt) / 1000);
    try {
      const session = await completeMutation.mutateAsync({
        config,
        messages,
        durationSec,
      });
      useInterviewStore.getState().finish(session);
      queryClient.invalidateQueries({ queryKey: interviewKeys.all });
      queryClient.invalidateQueries({ queryKey: analyticsSummaryKey });
      queryClient.invalidateQueries({ queryKey: notificationsKey });
    } catch (error) {
      toast.error('Could not generate summary', {
        description: getErrorMessage(error),
      });
    }
  }, [completeMutation, queryClient]);

  const requestTurn = useCallback(async () => {
    const { config, messages } = useInterviewStore.getState();
    if (!config) return;
    useInterviewStore.getState().setTyping(true);
    try {
      const turn = await turnMutation.mutateAsync({ config, messages });
      useInterviewStore.getState().pushMessage(message('interviewer', turn.reply));
      useInterviewStore.getState().setTyping(false);
      if (turn.isFinal) await complete();
    } catch (error) {
      useInterviewStore.getState().setTyping(false);
      toast.error('The interviewer got stuck', {
        description: getErrorMessage(error),
      });
    }
  }, [turnMutation, complete]);

  const start = useCallback(
    (config: InterviewConfig) => {
      useInterviewStore.getState().begin(config);
      void requestTurn();
    },
    [requestTurn],
  );

  const sendAnswer = useCallback(
    (text: string) => {
      const trimmed = text.trim();
      if (!trimmed) return;
      useInterviewStore.getState().pushMessage(message('candidate', trimmed));
      void requestTurn();
    },
    [requestTurn],
  );

  const endEarly = useCallback(() => void complete(), [complete]);

  return {
    ...store,
    start,
    sendAnswer,
    endEarly,
    isSummarizing: store.phase === 'summarizing',
  };
}
