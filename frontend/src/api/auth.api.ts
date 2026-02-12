import { apiClient } from './client';
import type {
  ApiResponse,
  LoginResult,
  SignupResult,
  RefreshResult,
} from '@/types';
import type { SignupInput, LoginInput, VerifyOtpInput, ResendOtpInput } from '@/schemas/auth.schema';

export const authApi = {
  signup(data: SignupInput): Promise<ApiResponse<SignupResult>> {
    return apiClient.post('/auth/signup', { ...data, agreementVersion: '1.0' }).then((r) => r.data);
  },

  login(data: LoginInput): Promise<ApiResponse<LoginResult>> {
    return apiClient.post('/auth/login', data).then((r) => r.data);
  },

  verifyOtp(data: VerifyOtpInput): Promise<ApiResponse> {
    return apiClient.post('/auth/verify-otp', data).then((r) => r.data);
  },

  resendOtp(data: ResendOtpInput): Promise<ApiResponse> {
    return apiClient.post('/auth/resend-otp', data).then((r) => r.data);
  },

  refresh(refreshToken: string): Promise<ApiResponse<RefreshResult>> {
    return apiClient.post('/auth/refresh', { refreshToken }).then((r) => r.data);
  },

  logout(): Promise<ApiResponse> {
    return apiClient.post('/auth/logout').then((r) => r.data);
  },
};
