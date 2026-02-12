import { useMutation } from '@tanstack/react-query';
import { authApi } from '@/api/auth.api';
import { useAuthStore } from '@/store/auth.store';
import { showToast } from '@/lib/toast';
import { logger } from '@/lib/logger';
import type { SignupInput, LoginInput, VerifyOtpInput, ResendOtpInput } from '@/schemas/auth.schema';
import type { AxiosError } from 'axios';
import type { ApiErrorResponse } from '@/types';

export function useSignup() {
  return useMutation({
    mutationFn: (data: SignupInput) => authApi.signup(data),
    onSuccess: (res) => {
      showToast.success(res.message);
    },
    onError: (error: AxiosError<ApiErrorResponse>) => {
      showToast.error(error.response?.data?.error?.message || 'Signup failed');
      logger.error('Signup failed', { code: error.response?.data?.error?.code });
    },
  });
}

export function useLogin() {
  const setAuth = useAuthStore((s) => s.setAuth);

  return useMutation({
    mutationFn: (data: LoginInput) => authApi.login(data),
    onSuccess: (res) => {
      const { tokens, user } = res.data!;
      setAuth(user, tokens.accessToken, tokens.refreshToken);
      showToast.success('Welcome back!');
    },
    onError: (error: AxiosError<ApiErrorResponse>) => {
      showToast.error(error.response?.data?.error?.message || 'Login failed');
      logger.error('Login failed', { code: error.response?.data?.error?.code });
    },
  });
}

export function useVerifyOtp() {
  return useMutation({
    mutationFn: (data: VerifyOtpInput) => authApi.verifyOtp(data),
    onSuccess: (res) => {
      showToast.success(res.message);
    },
    onError: (error: AxiosError<ApiErrorResponse>) => {
      showToast.error(error.response?.data?.error?.message || 'OTP verification failed');
    },
  });
}

export function useResendOtp() {
  return useMutation({
    mutationFn: (data: ResendOtpInput) => authApi.resendOtp(data),
    onSuccess: (res) => {
      showToast.success(res.message);
    },
    onError: (error: AxiosError<ApiErrorResponse>) => {
      showToast.error(error.response?.data?.error?.message || 'Failed to resend OTP');
    },
  });
}

export function useLogout() {
  const logout = useAuthStore((s) => s.logout);

  return useMutation({
    mutationFn: () => authApi.logout(),
    onSuccess: () => {
      logout();
      showToast.info('Logged out');
    },
    onError: () => {
      // Force logout even on error
      logout();
    },
  });
}
