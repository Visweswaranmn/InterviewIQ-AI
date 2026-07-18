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
import { apiFetch } from '@/services/api/http';

/** Thin, typed wrappers over the auth endpoints. All errors surface as ApiError. */
export const authApi = {
  register(body: RegisterRequest) {
    return apiFetch<AuthResponse>('/auth/register', {
      method: 'POST',
      body,
      skipAuth: true,
    });
  },

  login(body: LoginRequest) {
    return apiFetch<AuthResponse>('/auth/login', {
      method: 'POST',
      body,
      skipAuth: true,
    });
  },

  forgotPassword(email: string) {
    return apiFetch<ForgotPasswordResponse>('/auth/forgot-password', {
      method: 'POST',
      body: { email },
      skipAuth: true,
    });
  },

  resetPassword(body: ResetPasswordRequest) {
    return apiFetch<void>('/auth/reset-password', {
      method: 'POST',
      body,
      skipAuth: true,
    });
  },

  me() {
    return apiFetch<User>('/auth/me', { method: 'GET' });
  },

  updateProfile(body: UpdateProfileRequest) {
    return apiFetch<User>('/auth/profile', { method: 'PATCH', body });
  },

  changePassword(body: ChangePasswordRequest) {
    return apiFetch<void>('/auth/change-password', { method: 'POST', body });
  },
};
