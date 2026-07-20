import type {
  BookmarkedQuestion,
  InterviewQuestion,
  QuestionConfig,
  QuestionSet,
} from '@/types/question';
import { apiFetch } from '@/services/api/http';

export const questionsApi = {
  generate(config: QuestionConfig): Promise<QuestionSet> {
    return apiFetch<QuestionSet>('/questions/generate', {
      method: 'POST',
      body: config,
    });
  },
};

export const bookmarksApi = {
  list(): Promise<BookmarkedQuestion[]> {
    return apiFetch<BookmarkedQuestion[]>('/bookmarks');
  },

  add(question: InterviewQuestion, role: string): Promise<BookmarkedQuestion> {
    return apiFetch<BookmarkedQuestion>('/bookmarks', {
      method: 'POST',
      body: { question, role },
    });
  },

  remove(id: string): Promise<void> {
    return apiFetch<void>(`/bookmarks/${id}`, { method: 'DELETE' });
  },
};
