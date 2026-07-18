interface AuthHeaderProps {
  title: string;
  subtitle: React.ReactNode;
}

/** Consistent heading block above each auth form. */
export function AuthHeader({ title, subtitle }: AuthHeaderProps) {
  return (
    <div className="mb-6 space-y-1.5">
      <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
      <p className="text-sm text-muted-foreground">{subtitle}</p>
    </div>
  );
}
