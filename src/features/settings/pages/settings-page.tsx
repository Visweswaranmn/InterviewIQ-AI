import { Container } from '@/components/ui/container';
import { PageHeader } from '@/components/layout/page-header';
import { AppearanceCard } from '../components/appearance-card';
import { LanguageCard } from '../components/language-card';
import { NotificationPreferencesCard } from '../components/notification-preferences-card';
import { AccountCard } from '../components/account-card';
import { SecurityCard } from '../components/security-card';
import { DangerZoneCard } from '../components/danger-zone-card';

export function SettingsPage() {
  return (
    <>
      <title>Settings · InterviewIQ AI</title>
      <PageHeader
        title="Settings"
        description="Manage your appearance, language, notifications, and account."
      />

      <Container className="max-w-3xl space-y-6 py-8">
        <AppearanceCard />
        <LanguageCard />
        <NotificationPreferencesCard />
        <AccountCard />
        <SecurityCard />
        <DangerZoneCard />
      </Container>
    </>
  );
}
