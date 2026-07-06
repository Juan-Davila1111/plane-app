export type Rol = 'Administrador' | 'Responsable' | 'Usuario';
export type Estado = 'Pendiente' | 'En proceso' | 'Finalizado';
export type Periodicidad = 'Mensual' | 'Trimestral' | 'Semestral' | 'Anual';

export interface User {
  _id: string;
  nombre: string;
  correo: string;
  rol: Rol;
  activo: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Responsable {
  _id: string;
  nombre: string;
  cedula: string;
  cargo: string;
  categoria: string;
  createdAt: string;
  updatedAt: string;
}

export interface Tema {
  _id: string;
  item: string;
  dimension: string;
  politicaMIPG: string;
  proceso: string;
  tema: string;
  responsablePolitica?: Responsable | string;
  itemControlCentro: string;
  responsableItem?: Responsable | string;
  nombre: string;
  correo: string;
  periodicidad: Periodicidad;
  trimestre1: boolean;
  trimestre2: boolean;
  trimestre3: boolean;
  trimestre4: boolean;
  estado: Estado;
  createdAt: string;
  updatedAt: string;
}

export interface LoginCredentials {
  correo: string;
  password: string;
}

export interface RegisterData {
  nombre: string;
  correo: string;
  password: string;
  rol?: Rol;
}

export interface AuthResponse {
  user: User;
  token: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface DashboardStats {
  total: number;
  porDimension: Array<{ _id: string; count: number }>;
  porPolitica: Array<{ _id: string; count: number }>;
  porProceso: Array<{ _id: string; count: number }>;
  porEstado: Array<{ _id: string; count: number }>;
  porPeriodicidad: Array<{ _id: string; count: number }>;
  pendientes: number;
  enProceso: number;
  finalizados: number;
}

export interface TemaFilters {
  dimension?: string;
  politicaMIPG?: string;
  proceso?: string;
  estado?: string;
  periodicidad?: string;
  trimestre1?: string;
  trimestre2?: string;
  trimestre3?: string;
  trimestre4?: string;
  nombre?: string;
  correo?: string;
  page?: number;
  limit?: number;
  sort?: string;
  q?: string;
}

export interface ImportResult {
  total: number;
  importados: number;
  errores: number;
  detalles: Array<{
    fila: number;
    error: string;
  }>;
}
