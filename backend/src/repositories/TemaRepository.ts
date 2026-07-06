import Tema from '../models/Tema';
import { ITema, PaginatedResult } from '../types';

class TemaRepository {
  async create(data: Partial<ITema>): Promise<ITema> {
    const tema = new Tema(data);
    return await tema.save();
  }

  async findById(id: string): Promise<ITema | null> {
    return await Tema.findById(id)
      .populate('responsablePolitica')
      .populate('responsableItem');
  }

  async findAll(
    filters: any = {},
    page: number = 1,
    limit: number = 10,
    sort: string = '-createdAt'
  ): Promise<PaginatedResult<ITema>> {
    const query = Tema.find(filters)
      .sort(sort);

    const total = await Tema.countDocuments(filters);
    const totalPages = Math.ceil(total / limit);
    const data = await query.skip((page - 1) * limit).limit(limit);

    return {
      data,
      page,
      limit,
      total,
      totalPages,
    };
  }

  async search(q: string): Promise<ITema[]> {
    const regex = new RegExp(q, 'i');
    return await Tema.find({
      $or: [
        { tema: regex },
        { dimension: regex },
        { politicaMIPG: regex },
        { proceso: regex },
        { nombre: regex },
        { correo: regex },
      ],
    });
  }

  async update(id: string, data: Partial<ITema>): Promise<ITema | null> {
    return await Tema.findByIdAndUpdate(id, data, {
      new: true,
      runValidators: true,
    })
      .populate('responsablePolitica')
      .populate('responsableItem');
  }

  async delete(id: string): Promise<ITema | null> {
    return await Tema.findByIdAndDelete(id);
  }

  async getStats(): Promise<any> {
    const total = await Tema.countDocuments();
    const porDimension = await Tema.aggregate([
      { $group: { _id: '$dimension', count: { $sum: 1 } } },
    ]);
    const porPolitica = await Tema.aggregate([
      { $group: { _id: '$politicaMIPG', count: { $sum: 1 } } },
    ]);
    const porProceso = await Tema.aggregate([
      { $group: { _id: '$proceso', count: { $sum: 1 } } },
    ]);
    const porEstado = await Tema.aggregate([
      { $group: { _id: '$estado', count: { $sum: 1 } } },
    ]);
    const porPeriodicidad = await Tema.aggregate([
      { $group: { _id: '$periodicidad', count: { $sum: 1 } } },
    ]);
    const pendientes = await Tema.countDocuments({ estado: 'Pendiente' });
    const enProceso = await Tema.countDocuments({ estado: 'En proceso' });
    const finalizados = await Tema.countDocuments({ estado: 'Finalizado' });

    return {
      total,
      porDimension,
      porPolitica,
      porProceso,
      porEstado,
      porPeriodicidad,
      pendientes,
      enProceso,
      finalizados,
    };
  }
}

export default new TemaRepository();
