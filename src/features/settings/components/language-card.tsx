import { Globe } from 'lucide-react';
import type { AppLanguage } from '@/types/settings';
import { LANGUAGE_META } from '@/lib/locale';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Select } from '@/components/ui/select';
import { useSettings, useUpdateSettings } from '../hooks/use-settings';

export function LanguageCard() {
  const { data: settings } = useSettings();
  const update = useUpdateSettings();

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <Globe className="size-4 text-muted-foreground" aria-hidden />
          Language & region
        </CardTitle>
        <CardDescription>
          Sets the document language and how dates are formatted throughout the
          app. Full interface translation isn't available yet.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Select
          aria-label="Language"
          className="max-w-xs"
          options={LANGUAGE_META}
          value={settings?.language ?? 'en'}
          disabled={!settings}
          onChange={(e) =>
            update.mutate({ language: e.target.value as AppLanguage })
          }
        />
      </CardContent>
    </Card>
  );
}
