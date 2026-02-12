import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { userApi } from '@/api/user.api';
import { showToast } from '@/lib/toast';
import type { UpdateProfileInput, ChangePasswordInput } from '@/schemas/user.schema';
import type { AxiosError } from 'axios';
import type { ApiErrorResponse } from '@/types';

export function useProfile() {
  return useQuery({
    queryKey: ['user', 'profile'],
    queryFn: () => userApi.getProfile(),
    select: (res) => res.data!,
    staleTime: 5 * 60 * 1000,
  });
}

export function useUpdateProfile() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: UpdateProfileInput) => userApi.updateProfile(data),
    onSuccess: (res) => {
      qc.invalidateQueries({ queryKey: ['user', 'profile'] });
      showToast.success(res.message);
    },
    onError: (error: AxiosError<ApiErrorResponse>) => {
      showToast.error(error.response?.data?.error?.message || 'Update failed');
    },
  });
}

export function useChangePassword() {
  return useMutation({
    mutationFn: (data: ChangePasswordInput) => userApi.changePassword(data),
    onSuccess: (res) => {
      showToast.success(res.message);
    },
    onError: (error: AxiosError<ApiErrorResponse>) => {
      showToast.error(error.response?.data?.error?.message || 'Password change failed');
    },
  });
}

export function useSessions(page: number, limit = 10) {
  return useQuery({
    queryKey: ['user', 'sessions', page, limit],
    queryFn: () => userApi.getSessions(page, limit),
  });
}

export function useDevices() {
  return useQuery({
    queryKey: ['user', 'devices'],
    queryFn: () => userApi.getDevices(),
    select: (res) => res.data!,
  });
}

export function useRevokeSession() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (sessionId: string) => userApi.revokeSession(sessionId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['user', 'sessions'] });
      showToast.success('Session revoked');
    },
    onError: (error: AxiosError<ApiErrorResponse>) => {
      showToast.error(error.response?.data?.error?.message || 'Failed to revoke session');
    },
  });
}
