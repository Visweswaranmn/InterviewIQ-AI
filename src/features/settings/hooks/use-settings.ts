import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { UpdateSettingsRequest, UserSettings } from '@/types/settings';
import type { ApiError } from '@/services/api/errors';
import { settingsApi } from '../api/settings-api';

const settingsKey = ['settings'] as const;

// The current user's account settings — language, notification prefs.
export function useSettings() {
  return useQuery({
    queryKey: settingsKey,
    queryFn: settingsApi.get,
  });
}

// Optimistic merge on update, so a toggle flips right away instead of waiting.
export function useUpdateSettings() {
  const queryClient = useQueryClient();

  return useMutation<
    UserSettings,
    ApiError,
    UpdateSettingsRequest,
    { previous: UserSettings | undefined }
  >({
    mutationFn: (patch) => settingsApi.update(patch),
    onMutate: async (patch) => {
      await queryClient.cancelQueries({ queryKey: settingsKey });
      const previous = queryClient.getQueryData<UserSettings>(settingsKey);
      if (previous) {
        queryClient.setQueryData<UserSettings>(settingsKey, {
          language: patch.language ?? previous.language,
          notificationPreferences: {
            ...previous.notificationPreferences,
            ...patch.notificationPreferences,
          },
        });
      }
      return { previous };
    },
    onError: (_error, _patch, context) => {
      if (context) queryClient.setQueryData(settingsKey, context.previous);
    },
    onSuccess: (settings) => queryClient.setQueryData(settingsKey, settings),
  });
}

// Permanently deletes the account. Caller has to clear the session and navigate
// away once it succeeds.
export function useDeleteAccount() {
  return useMutation<void, ApiError, void>({
    mutationFn: () => settingsApi.deleteAccount(),
  });
}
