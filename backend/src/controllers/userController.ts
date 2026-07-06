import { Response } from 'express';
import UserService from '../services/UserService';
import { AuthRequest } from '../types';

export const getUsers = async (req: AuthRequest, res: Response) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const result = await UserService.getAllUsers(page, limit);
    res.json({
      success: true,
      data: result,
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

export const createUser = async (req: AuthRequest, res: Response) => {
  try {
    const user = await UserService.createUser(req.body);
    res.status(201).json({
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

export const updateUser = async (req: AuthRequest, res: Response) => {
  try {
    const user = await UserService.updateUser(req.params.id as string, req.body);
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

export const deleteUser = async (req: AuthRequest, res: Response) => {
  try {
    await UserService.deleteUser(req.params.id as string);
    res.json({
      success: true,
      message: 'Usuario eliminado correctamente',
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

export const activateUser = async (req: AuthRequest, res: Response) => {
  try {
    const user = await UserService.activateUser(req.params.id as string);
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

export const deactivateUser = async (req: AuthRequest, res: Response) => {
  try {
    const user = await UserService.deactivateUser(req.params.id as string);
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
