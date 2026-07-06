import { Response } from 'express';
import ResponsableService from '../services/ResponsableService';
import { AuthRequest } from '../types';

export const getResponsables = async (req: AuthRequest, res: Response) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const q = req.query.q as string;
    const result = await ResponsableService.getAll(page, limit, q);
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

export const createResponsable = async (req: AuthRequest, res: Response) => {
  try {
    const responsable = await ResponsableService.create(req.body);
    res.status(201).json({
      success: true,
      data: responsable,
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

export const updateResponsable = async (req: AuthRequest, res: Response) => {
  try {
    const responsable = await ResponsableService.update(req.params.id as string, req.body);
    res.json({
      success: true,
      data: responsable,
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

export const searchResponsables = async (req: AuthRequest, res: Response) => {
  try {
    const q = req.query.q as string;
    if (!q) {
      return res.json({ success: true, data: [] });
    }
    const responsables = await ResponsableService.search(q);
    res.json({ success: true, data: responsables });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const deleteResponsable = async (req: AuthRequest, res: Response) => {
  try {
    await ResponsableService.delete(req.params.id as string);
    res.json({
      success: true,
      message: 'Responsable eliminado correctamente',
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};
