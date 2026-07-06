import { Response } from 'express';
import ImportService from '../services/ImportService';
import { AuthRequest } from '../types';
import fs from 'fs';

export const importExcel = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Por favor suba un archivo Excel',
      });
    }

    const result = await ImportService.importExcel(req.file.path);

    fs.unlinkSync(req.file.path);

    res.json({
      success: true,
      data: result,
      message: 'Importación completada correctamente',
    });
  } catch (error: any) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};
