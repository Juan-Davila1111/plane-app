import express from 'express';
import multer from 'multer';
import path from 'path';
import { importExcel } from '../controllers/importController';
import { protect, authorize } from '../middlewares/authMiddleware';

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '../uploads'));
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  },
});

const upload = multer({
  storage,
  fileFilter: (req, file, cb) => {
    if (
      file.mimetype ===
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' ||
      file.mimetype === 'application/vnd.ms-excel'
    ) {
      cb(null, true);
    } else {
      cb(new Error('Solo se permiten archivos Excel'));
    }
  },
});

const router = express.Router();

router.use(protect);
router.use(authorize('Administrador'));

/**
 * @swagger
 * /api/excel/import:
 *   post:
 *     summary: Importar datos desde un archivo Excel
 *     tags: [Import]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               file:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200:
 *         description: Importación exitosa
 */
router.post('/import', upload.single('file'), importExcel);

export default router;
