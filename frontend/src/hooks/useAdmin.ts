import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminApi } from '@/api/admin.api';
import { showToast } from '@/lib/toast';
import type { AxiosError } from 'axios';
import type { ApiErrorResponse } from '@/types';

export function useAdminUsers(params: { page?: number; limit?: number; search?: string; isActive?: string; isBanned?: string }) {
  return useQuery({
    queryKey: ['admin', 'users', params],
    queryFn: () => adminApi.listUsers(params),
  });
}

export function useBanUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ userId, reason }: { userId: string; reason: string }) =>
      adminApi.banUser(userId, reason),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin', 'users'] });
      showToast.success('User banned');
    },
    onError: (error: AxiosError<ApiErrorResponse>) => {
      showToast.error(error.response?.data?.error?.message || 'Failed to ban user');
    },
  });
}

export function useUnbanUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (userId: string) => adminApi.unbanUser(userId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin', 'users'] });
      showToast.success('User unbanned');
    },
    onError: (error: AxiosError<ApiErrorResponse>) => {
      showToast.error(error.response?.data?.error?.message || 'Failed to unban user');
    },
  });
}

export function useBannedIps() {
  return useQuery({
    queryKey: ['admin', 'banned-ips'],
    queryFn: () => adminApi.listBannedIps(),
    select: (res) => res.data!,
  });
}

export function useBanIp() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ ipAddress, reason, durationHours }: { ipAddress: string; reason?: string; durationHours?: number }) =>
      adminApi.banIp(ipAddress, reason, durationHours),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin', 'banned-ips'] });
      showToast.success('IP banned');
    },
    onError: (error: AxiosError<ApiErrorResponse>) => {
      showToast.error(error.response?.data?.error?.message || 'Failed to ban IP');
    },
  });
}

export function useUnbanIp() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (ipAddress: string) => adminApi.unbanIp(ipAddress),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin', 'banned-ips'] });
      showToast.success('IP unbanned');
    },
    onError: (error: AxiosError<ApiErrorResponse>) => {
      showToast.error(error.response?.data?.error?.message || 'Failed to unban IP');
    },
  });
}

export function useAssignRole() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ userId, roleId }: { userId: string; roleId: string }) =>
      adminApi.assignRole(userId, roleId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin', 'users'] });
      showToast.success('Role assigned');
    },
    onError: (error: AxiosError<ApiErrorResponse>) => {
      showToast.error(error.response?.data?.error?.message || 'Failed to assign role');
    },
  });
}

export function useRevokeRole() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ userId, roleId }: { userId: string; roleId: string }) =>
      adminApi.revokeRole(userId, roleId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin', 'users'] });
      showToast.success('Role revoked');
    },
    onError: (error: AxiosError<ApiErrorResponse>) => {
      showToast.error(error.response?.data?.error?.message || 'Failed to revoke role');
    },
  });
}
