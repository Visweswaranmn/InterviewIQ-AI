import { useMutation, useQueryClient } from '@tanstack/react-query';
import type {
  AuthResponse,
  ChangePasswordRequest,
  ForgotPasswordResponse,
  LoginRequest,
  RegisterRequest,
  ResetPasswordRequest,
  UpdateProfileRequest,
} from '@/types/auth';
import type { User } from '@/types/user';
import type { ApiError } from '@/services/api/errors';
import { authApi } from '../api/auth-api';
import { useAuthStore } from '../store/auth-store';

const CURRENT_USER_KEY = ['auth', 'me'] as const;

// Log in, then seed the current-user cache so the app has it immediately.
export function useLogin() {
  const setSession = useAuthStore((s) => s.setSession);
  const queryClient = useQueryClient();

  return useMutation<AuthResponse, ApiError, LoginRequest>({
    mutationFn: authApi.login,
    onSuccess: (data) => {
      setSession(data);
      queryClient.setQueryData(CURRENT_USER_KEY, data.user);
    },
  });
}

// Register and sign straight in with the session that comes back.
export function useRegister() {
  const setSession = useAuthStore((s) => s.setSession);
  const queryClient = useQueryClient();

  return useMutation<AuthResponse, ApiError, RegisterRequest>({
    mutationFn: authApi.register,
    onSuccess: (data) => {
      setSession(data);
      queryClient.setQueryData(CURRENT_USER_KEY, data.user);
    },
  });
}

export function useForgotPassword() {
  return useMutation<ForgotPasswordResponse, ApiError, string>({
    mutationFn: authApi.forgotPassword,
  });
}

export function useResetPassword() {
  return useMutation<void, ApiError, ResetPasswordRequest>({
    mutationFn: authApi.resetPassword,
  });
}

// Save profile edits and mirror them into the store + query cache.
export function useUpdateProfile() {
  const setUser = useAuthStore((s) => s.setUser);
  const queryClient = useQueryClient();

  return useMutation<User, ApiError, UpdateProfileRequest>({
    mutationFn: authApi.updateProfile,
    onSuccess: (user) => {
      setUser(user);
      queryClient.setQueryData(CURRENT_USER_KEY, user);
    },
  });
}

export function useChangePassword() {
  return useMutation<void, ApiError, ChangePasswordRequest>({
    mutationFn: authApi.changePassword,
  });
}

// Drop the session and clear every cached query — nothing user-specific lingers.
export function useLogout() {
  const clearSession = useAuthStore((s) => s.clearSession);
  const queryClient = useQueryClient();

  return () => {
    clearSession();
    queryClient.clear();
  };
}
