import { BookOpen } from 'lucide-react';
import type { RecommendedTopic } from '@/types/learning';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

export function RecommendedTopics({ topics }: { topics: RecommendedTopic[] }) {
  if (topics.length === 0) return null;
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <BookOpen className="size-4 text-muted-foreground" aria-hidden />
          Recommended topics
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ul className="grid gap-3 sm:grid-cols-2">
          {topics.map((topic) => (
            <li key={topic.title} className="rounded-lg border p-3">
              <p className="text-sm font-medium">{topic.title}</p>
              <p className="mt-0.5 text-sm text-muted-foreground">
                {topic.reason}
              </p>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
