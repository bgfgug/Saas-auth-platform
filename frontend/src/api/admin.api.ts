import { apiClient } from './client';
import type {
  ApiResponse,
  PaginatedResponse,
  AdminUserView,
  IpBlacklistEntry,
} from '@/types';

export const adminApi = {
  listUsers(params: { page?: number; limit?: number; search?: string; isActive?: string; isBanned?: string }): Promise<PaginatedResponse<AdminUserView>> {
    return apiClient.get('/admin/users', { params }).then((r) => r.data);
  },

  banUser(userId: string, reason: string): Promise<ApiResponse> {
    return apiClient.post('/admin/users/ban', { userId, reason }).then((r) => r.data);
  },

  unbanUser(userId: string): Promise<ApiResponse> {
    return apiClient.post('/admin/users/unban', { userId }).then((r) => r.data);
  },

  banIp(ipAddress: string, reason?: string, durationHours?: number): Promise<ApiResponse> {
    return apiClient.post('/admin/ip/ban', { ipAddress, reason, durationHours }).then((r) => r.data);
  },

  unbanIp(ipAddress: string): Promise<ApiResponse> {
    return apiClient.post('/admin/ip/unban', { ipAddress }).then((r) => r.data);
  },

  listBannedIps(): Promise<ApiResponse<IpBlacklistEntry[]>> {
    return apiClient.get('/admin/ip/banned').then((r) => r.data);
  },

  assignRole(userId: string, roleId: string): Promise<ApiResponse> {
    return apiClient.post('/admin/roles/assign', { userId, roleId }).then((r) => r.data);
  },

  revokeRole(userId: string, roleId: string): Promise<ApiResponse> {
    return apiClient.post('/admin/roles/revoke', { userId, roleId }).then((r) => r.data);
  },
};
