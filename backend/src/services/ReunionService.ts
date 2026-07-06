import ReunionRepository from '../repositories/ReunionRepository';
import Tema from '../models/Tema';
import { IReunion, PaginatedResult } from '../types';

class ReunionService {
  async getAll(page: number = 1, limit: number = 10): Promise<PaginatedResult<IReunion>> {
    return await ReunionRepository.findAll(page, limit);
  }

  async create(data: Partial<IReunion>): Promise<IReunion> {
    // Actualizar estado del tema a "En proceso"
    if (data.tema) {
      await Tema.findByIdAndUpdate(data.tema, { estado: 'En proceso' });
    }
    return await ReunionRepository.create(data);
  }

  async update(id: string, data: Partial<IReunion>): Promise<IReunion | null> {
    const oldReunion = await ReunionRepository.findById(id);
    // Si cambió el tema, revertir el anterior y actualizar el nuevo
    if (data.tema && oldReunion && oldReunion.tema) {
      const oldTemaId = typeof oldReunion.tema === 'object' ? oldReunion.tema._id : oldReunion.tema;
      if (oldTemaId.toString() !== data.tema.toString()) {
        await Tema.findByIdAndUpdate(oldTemaId, { estado: 'Pendiente' });
        await Tema.findByIdAndUpdate(data.tema, { estado: 'En proceso' });
      }
    }
    return await ReunionRepository.update(id, data);
  }

  async delete(id: string): Promise<IReunion | null> {
    const reunion = await ReunionRepository.findById(id);
    if (reunion && reunion.tema) {
      const temaId = typeof reunion.tema === 'object' ? reunion.tema._id : reunion.tema;
      await Tema.findByIdAndUpdate(temaId, { estado: 'Pendiente' });
    }
    return await ReunionRepository.delete(id);
  }
}

export default new ReunionService();
