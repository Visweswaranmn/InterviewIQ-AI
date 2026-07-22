import { Palette } from 'lucide-react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { ThemeModeSelector } from './theme-mode-selector';

export function AppearanceCard() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <Palette className="size-4 text-muted-foreground" aria-hidden />
          Appearance
        </CardTitle>
        <CardDescription>Choose how InterviewIQ looks on this device.</CardDescription>
      </CardHeader>
      <CardContent>
        <ThemeModeSelector />
      </CardContent>
    </Card>
  );
}
