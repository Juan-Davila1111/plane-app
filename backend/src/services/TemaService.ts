import TemaRepository from '../repositories/TemaRepository';
import { ITema, PaginatedResult } from '../types';

class TemaService {
  async getAll(
    filters: any = {},
    page: number = 1,
    limit: number = 10,
    sort: string = '-createdAt'
  ): Promise<PaginatedResult<ITema>> {
    const query: any = {};

    if (filters.dimension) {
      query.dimension = filters.dimension;
    }
    if (filters.politicaMIPG) {
      query.politicaMIPG = filters.politicaMIPG;
    }
    if (filters.proceso) {
      query.proceso = filters.proceso;
    }
    if (filters.nombre) {
      query.nombre = { $regex: filters.nombre, $options: 'i' };
    }
    if (filters.correo) {
      query.correo = { $regex: filters.correo, $options: 'i' };
    }
    if (filters.estado) {
      if (Array.isArray(filters.estado)) {
        query.estado = { $in: filters.estado };
      } else {
        query.estado = filters.estado;
      }
    }
    if (filters.periodicidad) {
      query.periodicidad = filters.periodicidad;
    }
    if (filters.trimestre1 !== undefined) {
      query.trimestre1 = filters.trimestre1 === 'true';
    }
    if (filters.trimestre2 !== undefined) {
      query.trimestre2 = filters.trimestre2 === 'true';
    }
    if (filters.trimestre3 !== undefined) {
      query.trimestre3 = filters.trimestre3 === 'true';
    }
    if (filters.trimestre4 !== undefined) {
      query.trimestre4 = filters.trimestre4 === 'true';
    }

    return await TemaRepository.findAll(query, page, limit, sort);
  }

  async getById(id: string): Promise<ITema | null> {
    return await TemaRepository.findById(id);
  }

  async create(data: Partial<ITema>): Promise<ITema> {
    return await TemaRepository.create(data);
  }

  async update(id: string, data: Partial<ITema>): Promise<ITema | null> {
    return await TemaRepository.update(id, data);
  }

  async delete(id: string): Promise<ITema | null> {
    return await TemaRepository.delete(id);
  }

  async search(q: string): Promise<ITema[]> {
    return await TemaRepository.search(q);
  }

  async getStats(): Promise<any> {
    return await TemaRepository.getStats();
  }
}

export default new TemaService();
