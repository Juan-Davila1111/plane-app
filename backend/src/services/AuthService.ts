import jwt from 'jsonwebtoken';
import UserRepository from '../repositories/UserRepository';
import { IUser, Rol } from '../types';
import { Types } from 'mongoose';

class AuthService {
  generateToken(id: Types.ObjectId): string {
    return jwt.sign({ id: id.toString() }, process.env.JWT_SECRET || 'secret', {
      expiresIn: process.env.JWT_EXPIRE || '30d',
    } as jwt.SignOptions);
  }

  async register(
    nombre: string,
    correo: string,
    password: string,
    rol: Rol = 'Usuario'
  ): Promise<{ user: IUser; token: string }> {
    const existingUser = await UserRepository.findByEmail(correo);
    if (existingUser) {
      throw new Error('El correo ya está registrado');
    }

    const user = await UserRepository.create({
      nombre,
      correo,
      password,
      rol,
    });

    const token = this.generateToken(user._id);

    return { user, token };
  }

  async login(
    correo: string,
    password: string
  ): Promise<{ user: IUser; token: string }> {
    const user = await UserRepository.findByEmail(correo);
    if (!user) {
      throw new Error('Credenciales inválidas');
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      throw new Error('Credenciales inválidas');
    }

    if (!user.activo) {
      throw new Error('Usuario desactivado');
    }

    const token = this.generateToken(user._id);

    return { user, token };
  }

  async getProfile(id: string): Promise<IUser | null> {
    return await UserRepository.findById(id);
  }

  async changePassword(
    userId: string,
    currentPassword: string,
    newPassword: string
  ): Promise<void> {
    const user = await UserRepository.findById(userId);
    if (!user) {
      throw new Error('Usuario no encontrado');
    }

    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      throw new Error('Contraseña actual incorrecta');
    }

    user.password = newPassword;
    await user.save();
  }
}

export default new AuthService();
