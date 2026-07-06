import Responsable from '../models/Responsable';
import { IResponsable, PaginatedResult } from '../types';

class ResponsableRepository {
  async create(data: Partial<IResponsable>): Promise<IResponsable> {
    const responsable = new Responsable(data);
    return await responsable.save();
  }

  async findById(id: string): Promise<IResponsable | null> {
    return await Responsable.findById(id);
  }

  async findByCedula(cedula: string): Promise<IResponsable | null> {
    return await Responsable.findOne({ cedula });
  }

  async findAll(page: number = 1, limit: number = 10, q?: string): Promise<PaginatedResult<IResponsable>> {
    let filter: any = {};
    if (q) {
      const regex = new RegExp(q, 'i');
      filter = {
        $or: [
          { nombre: regex },
          { cedula: regex },
          { cargo: regex },
          { categoria: regex },
        ],
      };
    }
    const total = await Responsable.countDocuments(filter);
    const totalPages = Math.ceil(total / limit);
    const data = await Responsable.find(filter)
      .sort({ nombre: 1 })
      .skip((page - 1) * limit)
      .limit(limit);
    return { data, page, limit, total, totalPages };
  }

  async search(q: string): Promise<IResponsable[]> {
    const regex = new RegExp(q, 'i');
    return await Responsable.find({
      $or: [
        { nombre: regex },
        { cedula: regex },
        { cargo: regex },
        { categoria: regex },
      ],
    }).sort({ nombre: 1 });
  }

  async update(id: string, data: Partial<IResponsable>): Promise<IResponsable | null> {
    return await Responsable.findByIdAndUpdate(id, data, {
      new: true,
      runValidators: true,
    });
  }

  async delete(id: string): Promise<IResponsable | null> {
    return await Responsable.findByIdAndDelete(id);
  }
}

export default new ResponsableRepository();
