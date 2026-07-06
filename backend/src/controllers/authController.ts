import { Response } from 'express';
import AuthService from '../services/AuthService';
import { AuthRequest } from '../types';

export const register = async (req: AuthRequest, res: Response) => {
  try {
    const { nombre, correo, password } = req.body;
    const result = await AuthService.register(nombre, correo, password, 'Administrador');

    res.status(201).json({
      success: true,
      data: {
        user: {
          _id: result.user._id,
          nombre: result.user.nombre,
          correo: result.user.correo,
          rol: result.user.rol,
          activo: result.user.activo,
        },
        token: result.token,
      },
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

export const login = async (req: AuthRequest, res: Response) => {
  try {
    const { correo, password } = req.body;
    const result = await AuthService.login(correo, password);

    res.json({
      success: true,
      data: {
        user: {
          _id: result.user._id,
          nombre: result.user.nombre,
          correo: result.user.correo,
          rol: result.user.rol,
          activo: result.user.activo,
        },
        token: result.token,
      },
    });
  } catch (error: any) {
    res.status(401).json({
      success: false,
      message: error.message,
    });
  }
};

export const getProfile = async (req: AuthRequest, res: Response) => {
  try {
    const user = await AuthService.getProfile(req.user!._id.toString());

    res.json({
      success: true,
      data: user,
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

export const changePassword = async (req: AuthRequest, res: Response) => {
  try {
    const { currentPassword, newPassword } = req.body;
    await AuthService.changePassword(req.user!._id.toString(), currentPassword, newPassword);

    res.json({
      success: true,
      message: 'Contraseña actualizada correctamente',
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};
