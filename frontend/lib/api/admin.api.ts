import { apiClient } from './client';
import type { ApiSuccess } from '@/types';

interface Teacher {
  _id: string;
  name: string;
  email: string;
  phone: string;
  slug: string;
  subject?: string;
  subscriptionStatus: 'trial' | 'active' | 'suspended' | 'expired';
  subscriptionExpiry: string;
  status: 'pending' | 'active';
  totalStudents: number;
  isActive: boolean;
  lastLogin: string | null;
  createdAt: string;
}

interface CreateTeacherPayload {
  name: string;
  email: string;
  phone: string;
  password: string;
  slug?: string;
  subject?: string;
  subscriptionStatus?: 'trial' | 'active';
  subscriptionExpiry?: string;
}

interface UpdateTeacherPayload {
  name?: string;
  email?: string;
  phone?: string;
  slug?: string;
  subject?: string;
  subscriptionStatus?: string;
  subscriptionExpiry?: string;
  status?: 'pending' | 'active';
}

interface TeachersListResponse extends ApiSuccess<{ 
  teachers: Teacher[];
  pagination?: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  }
}> {}

interface TeacherDetailResponse extends ApiSuccess<{ teacher: Teacher & { stats?: any } }> {}
interface CreateTeacherResponse extends ApiSuccess<{ teacher: Teacher }> {}
interface UpdateTeacherResponse extends ApiSuccess<{ teacher: Teacher }> {}
interface DashboardResponse extends ApiSuccess<{ dashboard: any }> {}

export const adminApi = {
  // Dashboard
  getDashboard: (): Promise<DashboardResponse> =>
    apiClient.get('/admin/dashboard'),

  // Teachers Management
  listTeachers: (page = 1, limit = 10, filters?: { subscriptionStatus?: string; status?: string; search?: string }): Promise<TeachersListResponse> => {
    const params = new URLSearchParams({ page: String(page), limit: String(limit) });
    if (filters?.subscriptionStatus) params.append('subscriptionStatus', filters.subscriptionStatus);
    if (filters?.status) params.append('status', filters.status);
    if (filters?.search) params.append('search', filters.search);
    return apiClient.get(`/admin/teachers?${params.toString()}`);
  },

  getTeacher: (id: string): Promise<TeacherDetailResponse> =>
    apiClient.get(`/admin/teachers/${id}`),

  createTeacher: (payload: CreateTeacherPayload): Promise<CreateTeacherResponse> =>
    apiClient.post('/admin/teachers', payload),

  updateTeacher: (id: string, payload: UpdateTeacherPayload): Promise<UpdateTeacherResponse> =>
    apiClient.patch(`/admin/teachers/${id}`, payload),

  suspendTeacher: (id: string, reason?: string): Promise<UpdateTeacherResponse> =>
    apiClient.patch(`/admin/teachers/${id}/suspend`, { reason }),

  activateTeacher: (id: string): Promise<UpdateTeacherResponse> =>
    apiClient.patch(`/admin/teachers/${id}/activate`, {}),

  deleteTeacher: (id: string): Promise<ApiSuccess> =>
    apiClient.delete(`/admin/teachers/${id}`),

  renewSubscription: (id: string, months?: number): Promise<UpdateTeacherResponse> =>
    apiClient.patch(`/admin/teachers/${id}/subscription/renew`, { months }),
};

export type { Teacher, CreateTeacherPayload, UpdateTeacherPayload };
