import { Response } from 'express';
import TemaService from '../services/TemaService';
import { AuthRequest } from '../types';

export const getTemas = async (req: AuthRequest, res: Response) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const sort = (req.query.sort as string) || '-createdAt';

    const result = await TemaService.getAll(req.query, page, limit, sort);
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

export const getTemaById = async (req: AuthRequest, res: Response) => {
  try {
    const tema = await TemaService.getById(req.params.id as string);
    if (!tema) {
      return res.status(404).json({
        success: false,
        message: 'Tema no encontrado',
      });
    }
    res.json({
      success: true,
      data: tema,
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

export const createTema = async (req: AuthRequest, res: Response) => {
  try {
    const tema = await TemaService.create(req.body);
    res.status(201).json({
      success: true,
      data: tema,
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

export const updateTema = async (req: AuthRequest, res: Response) => {
  try {
    const tema = await TemaService.update(req.params.id as string, req.body);
    res.json({
      success: true,
      data: tema,
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

export const deleteTema = async (req: AuthRequest, res: Response) => {
  try {
    await TemaService.delete(req.params.id as string);
    res.json({
      success: true,
      message: 'Tema eliminado correctamente',
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

export const searchTemas = async (req: AuthRequest, res: Response) => {
  try {
    const q = req.query.q as string;
    const temas = await TemaService.search(q);
    res.json({
      success: true,
      data: temas,
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

export const getStats = async (req: AuthRequest, res: Response) => {
  try {
    const stats = await TemaService.getStats();
    res.json({
      success: true,
      data: stats,
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};
