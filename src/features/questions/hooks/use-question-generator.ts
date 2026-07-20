import { useMutation } from '@tanstack/react-query';
import type { QuestionConfig, QuestionSet } from '@/types/question';
import type { ApiError } from '@/services/api/errors';
import { questionsApi } from '../api/questions-api';

/** Generate a question set; regeneration is just calling this again. */
export function useGenerateQuestions() {
  return useMutation<QuestionSet, ApiError, QuestionConfig>({
    mutationFn: (config) => questionsApi.generate(config),
  });
}
