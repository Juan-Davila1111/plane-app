import UserRepository from '../repositories/UserRepository';
import { IUser, PaginatedResult } from '../types';

class UserService {
  async getAllUsers(page: number = 1, limit: number = 10): Promise<PaginatedResult<IUser>> {
    return await UserRepository.findAll(page, limit);
  }

  async createUser(userData: Partial<IUser>): Promise<IUser> {
    const existingUser = await UserRepository.findByEmail(userData.correo!);
    if (existingUser) {
      throw new Error('El correo ya está registrado');
    }
    return await UserRepository.create(userData);
  }

  async updateUser(id: string, userData: Partial<IUser>): Promise<IUser | null> {
    return await UserRepository.update(id, userData);
  }

  async deleteUser(id: string): Promise<IUser | null> {
    return await UserRepository.delete(id);
  }

  async activateUser(id: string): Promise<IUser | null> {
    return await UserRepository.update(id, { activo: true });
  }

  async deactivateUser(id: string): Promise<IUser | null> {
    return await UserRepository.update(id, { activo: false });
  }
}

export default new UserService();
