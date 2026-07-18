import { Container } from '@/components/ui/container';

interface PageHeaderProps {
  title: string;
  description?: string;
  /** Optional actions rendered on the right (buttons, menus). */
  actions?: React.ReactNode;
}

/** Consistent title + description + actions row for authenticated pages. */
export function PageHeader({ title, description, actions }: PageHeaderProps) {
  return (
    <div className="border-b bg-card">
      <Container className="flex flex-col gap-4 py-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
          {description && (
            <p className="text-sm text-muted-foreground">{description}</p>
          )}
        </div>
        {actions && <div className="flex items-center gap-2">{actions}</div>}
      </Container>
    </div>
  );
}
