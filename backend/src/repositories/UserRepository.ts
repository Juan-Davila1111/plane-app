import User from '../models/User';
import { IUser, PaginatedResult } from '../types';

class UserRepository {
  async create(userData: Partial<IUser>): Promise<IUser> {
    const user = new User(userData);
    return await user.save();
  }

  async findById(id: string): Promise<IUser | null> {
    return await User.findById(id);
  }

  async findByEmail(correo: string): Promise<IUser | null> {
    return await User.findOne({ correo });
  }

  async findAll(page: number = 1, limit: number = 10): Promise<PaginatedResult<IUser>> {
    const total = await User.countDocuments();
    const totalPages = Math.ceil(total / limit);
    const data = await User.find()
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);
    return { data, page, limit, total, totalPages };
  }

  async update(id: string, userData: Partial<IUser>): Promise<IUser | null> {
    return await User.findByIdAndUpdate(id, userData, {
      new: true,
      runValidators: true,
    });
  }

  async delete(id: string): Promise<IUser | null> {
    return await User.findByIdAndDelete(id);
  }
}

export default new UserRepository();
