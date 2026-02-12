import { apiClient } from './client';
import type {
  ApiResponse,
  PaginatedResponse,
  UserProfile,
  UserSession,
  UserDevice,
} from '@/types';
import type { UpdateProfileInput, ChangePasswordInput } from '@/schemas/user.schema';

export const userApi = {
  getProfile(): Promise<ApiResponse<UserProfile>> {
    return apiClient.get('/users/profile').then((r) => r.data);
  },

  updateProfile(data: UpdateProfileInput): Promise<ApiResponse<UserProfile>> {
    return apiClient.patch('/users/profile', data).then((r) => r.data);
  },

  changePassword(data: ChangePasswordInput): Promise<ApiResponse> {
    return apiClient.post('/users/change-password', data).then((r) => r.data);
  },

  getSessions(page = 1, limit = 10): Promise<PaginatedResponse<UserSession>> {
    return apiClient.get('/users/sessions', { params: { page, limit } }).then((r) => r.data);
  },

  getDevices(): Promise<ApiResponse<UserDevice[]>> {
    return apiClient.get('/users/devices').then((r) => r.data);
  },

  revokeSession(sessionId: string): Promise<ApiResponse> {
    return apiClient.delete(`/users/sessions/${sessionId}`).then((r) => r.data);
  },
};
