import type { User } from './user';

/** Request/response contract shared by the mock backend and the client API. */

export interface LoginRequest {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface ResetPasswordRequest {
  token: string;
  password: string;
}

export interface UpdateProfileRequest {
  name: string;
  headline?: string;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}

export interface AuthResponse {
  user: User;
  token: string;
  /** Token expiry in ms since epoch — used client-side to pre-empt 401s. */
  expiresAt: number;
}

export interface ForgotPasswordResponse {
  /**
   * The mock backend echoes the reset token so the flow is demoable without a
   * real inbox. A production API would email a link and never return this.
   */
  devResetToken: string;
}
