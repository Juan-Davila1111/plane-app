import ResponsableRepository from '../repositories/ResponsableRepository';
import { IResponsable, PaginatedResult } from '../types';

class ResponsableService {
  async getAll(page: number = 1, limit: number = 10, q?: string): Promise<PaginatedResult<IResponsable>> {
    return await ResponsableRepository.findAll(page, limit, q);
  }

  async create(data: Partial<IResponsable>): Promise<IResponsable> {
    const existing = await ResponsableRepository.findByCedula(data.cedula!);
    if (existing) {
      throw new Error('La cédula ya está registrada');
    }
    return await ResponsableRepository.create(data);
  }

  async update(id: string, data: Partial<IResponsable>): Promise<IResponsable | null> {
    return await ResponsableRepository.update(id, data);
  }

  async search(q: string): Promise<IResponsable[]> {
    return await ResponsableRepository.search(q);
  }

  async delete(id: string): Promise<IResponsable | null> {
    return await ResponsableRepository.delete(id);
  }
}

export default new ResponsableService();
