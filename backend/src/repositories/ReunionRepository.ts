import Reunion from '../models/Reunion';
import { IReunion, PaginatedResult } from '../types';

class ReunionRepository {
  async create(data: Partial<IReunion>): Promise<IReunion> {
    const reunion = new Reunion(data);
    return await reunion.save();
  }

  async findById(id: string): Promise<IReunion | null> {
    return await Reunion.findById(id).populate('tema');
  }

  async findAll(
    page: number = 1,
    limit: number = 10
  ): Promise<PaginatedResult<IReunion>> {
    const total = await Reunion.countDocuments();
    const totalPages = Math.ceil(total / limit);
    const data = await Reunion.find()
      .populate('tema')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    return {
      data,
      page,
      limit,
      total,
      totalPages,
    };
  }

  async update(id: string, data: Partial<IReunion>): Promise<IReunion | null> {
    return await Reunion.findByIdAndUpdate(id, data, {
      new: true,
      runValidators: true,
    }).populate('tema');
  }

  async delete(id: string): Promise<IReunion | null> {
    return await Reunion.findByIdAndDelete(id);
  }
}

export default new ReunionRepository();
