import { http, HttpResponse } from 'msw';
import type { UpdateSettingsRequest, UserSettings } from '@/types/settings';
import { settingsDb } from '../settings-db';
import { deleteUserAccount } from '../account/delete-account';
import { authenticate, unauthorized, url } from '../shared';

export const settingsHandlers = [
  http.get(url('/settings'), async ({ request }) => {
    const userId = await authenticate(request);
    if (!userId) return unauthorized();
    return HttpResponse.json<UserSettings>(await settingsDb.getByUser(userId));
  }),

  http.patch(url('/settings'), async ({ request }) => {
    const userId = await authenticate(request);
    if (!userId) return unauthorized();

    const patch = (await request.json()) as UpdateSettingsRequest;
    const current = await settingsDb.getByUser(userId);

    const updated: UserSettings = {
      language: patch.language ?? current.language,
      notificationPreferences: {
        ...current.notificationPreferences,
        ...patch.notificationPreferences,
      },
    };

    await settingsDb.save(userId, updated);
    return HttpResponse.json<UserSettings>(updated);
  }),

  http.delete(url('/account'), async ({ request }) => {
    const userId = await authenticate(request);
    if (!userId) return unauthorized();
    await deleteUserAccount(userId);
    return new HttpResponse(null, { status: 204 });
  }),
];
