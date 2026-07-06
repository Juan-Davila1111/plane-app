import apiClient from './api';
import type {
  LoginCredentials,
  RegisterData,
  AuthResponse,
  User,
  Responsable,
  Tema,
  PaginatedResponse,
  DashboardStats,
} from '../types';

export const authAPI = {
  login: async (credentials: LoginCredentials): Promise<AuthResponse> => {
    const { data } = await apiClient.post('/auth/login', credentials);
    return data.data;
  },
  register: async (userData: RegisterData): Promise<AuthResponse> => {
    const { data } = await apiClient.post('/auth/register', userData);
    return data.data;
  },
  getProfile: async (): Promise<User> => {
    const { data } = await apiClient.get('/auth/profile');
    return data.data;
  },
  changePassword: async (currentPassword: string, newPassword: string): Promise<void> => {
    await apiClient.put('/auth/change-password', { currentPassword, newPassword });
  },
};

export const responsableAPI = {
  getAll: async (params?: any): Promise<PaginatedResponse<Responsable>> => {
    const { data } = await apiClient.get('/responsables', { params });
    return data.data;
  },
  search: async (q: string): Promise<Responsable[]> => {
    const { data } = await apiClient.get('/responsables/search', { params: { q } });
    return data.data;
  },
  create: async (responsableData: Partial<Responsable>): Promise<Responsable> => {
    const { data } = await apiClient.post('/responsables', responsableData);
    return data.data;
  },
  update: async (id: string, responsableData: Partial<Responsable>): Promise<Responsable> => {
    const { data } = await apiClient.put(`/responsables/${id}`, responsableData);
    return data.data;
  },
  delete: async (id: string): Promise<void> => {
    await apiClient.delete(`/responsables/${id}`);
  },
};

export const temaAPI = {
  getAll: async (params: any = {}): Promise<PaginatedResponse<Tema>> => {
    const { data } = await apiClient.get('/temas', { params });
    return data.data;
  },
  getById: async (id: string): Promise<Tema> => {
    const { data } = await apiClient.get(`/temas/${id}`);
    return data.data;
  },
  search: async (q: string): Promise<Tema[]> => {
    const { data } = await apiClient.get('/temas/search', { params: { q } });
    return data.data;
  },
  create: async (temaData: Partial<Tema>): Promise<Tema> => {
    const { data } = await apiClient.post('/temas', temaData);
    return data.data;
  },
  update: async (id: string, temaData: Partial<Tema>): Promise<Tema> => {
    const { data } = await apiClient.put(`/temas/${id}`, temaData);
    return data.data;
  },
  delete: async (id: string): Promise<void> => {
    await apiClient.delete(`/temas/${id}`);
  },
  getStats: async (): Promise<DashboardStats> => {
    const { data } = await apiClient.get('/temas/stats');
    return data.data;
  },
};
