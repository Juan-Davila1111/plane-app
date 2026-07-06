import { Request } from 'express';
import { Document, Types } from 'mongoose';

export type Rol = 'Administrador' | 'Responsable' | 'Usuario';
export type Estado = 'Pendiente' | 'En proceso' | 'Finalizado';
export type Periodicidad = 'Mensual' | 'Trimestral' | 'Semestral' | 'Anual';

export interface IUser extends Document {
  _id: Types.ObjectId;
  nombre: string;
  correo: string;
  password: string;
  rol: Rol;
  activo: boolean;
  createdAt: Date;
  updatedAt: Date;
  comparePassword(candidatePassword: string): Promise<boolean>;
}

export interface IResponsable extends Document {
  _id: Types.ObjectId;
  nombre: string;
  cedula: string;
  cargo: string;
  categoria: string;
}

export interface ITema extends Document {
  _id: Types.ObjectId;
  item: string;
  dimension: string;
  politicaMIPG: string;
  proceso: string;
  tema: string;
  responsablePolitica?: Types.ObjectId | IResponsable;
  itemControlCentro: string;
  responsableItem?: Types.ObjectId | IResponsable;
  nombre: string;
  correo: string;
  periodicidad: Periodicidad;
  trimestre1: boolean;
  trimestre2: boolean;
  trimestre3: boolean;
  trimestre4: boolean;
  estado: Estado;
  createdAt: Date;
  updatedAt: Date;
}

export interface IReunion extends Document {
  _id: Types.ObjectId;
  fecha: Date;
  hora: string;
  tiempo: string;
  dimension: string;
  tema: Types.ObjectId | ITema;
  responsable: string;
  periodicidad: Periodicidad;
}

export interface AuthRequest extends Request {
  user?: IUser;
}

export interface PaginatedResult<T> {
  data: T[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}
