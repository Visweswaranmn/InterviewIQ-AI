import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { DeleteAccountDialog } from './delete-account-dialog';

export function DangerZoneCard() {
  const [dialogOpen, setDialogOpen] = useState(false);

  return (
    <Card className="border-destructive/30">
      <CardHeader>
        <CardTitle className="text-base text-destructive">Danger zone</CardTitle>
        <CardDescription>
          Permanently delete your account and all associated data.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Button variant="destructive" onClick={() => setDialogOpen(true)}>
          <Trash2 aria-hidden />
          Delete account
        </Button>
      </CardContent>
      <DeleteAccountDialog open={dialogOpen} onClose={() => setDialogOpen(false)} />
    </Card>
  );
}
