import { Response } from 'express';
import ReunionService from '../services/ReunionService';
import { AuthRequest } from '../types';

export const getReuniones = async (req: AuthRequest, res: Response) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const result = await ReunionService.getAll(page, limit);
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

export const createReunion = async (req: AuthRequest, res: Response) => {
  try {
    const reunion = await ReunionService.create(req.body);
    res.status(201).json({
      success: true,
      data: reunion,
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

export const updateReunion = async (req: AuthRequest, res: Response) => {
  try {
    const reunion = await ReunionService.update(req.params.id as string, req.body);
    res.json({
      success: true,
      data: reunion,
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

export const deleteReunion = async (req: AuthRequest, res: Response) => {
  try {
    await ReunionService.delete(req.params.id as string);
    res.json({
      success: true,
      message: 'Reunión eliminada correctamente',
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};
