import express from 'express';
import {
  getReuniones,
  createReunion,
  updateReunion,
  deleteReunion,
} from '../controllers/reunionController';
import { protect, authorize } from '../middlewares/authMiddleware';
import { validate, reunionSchema } from '../validators';

const router = express.Router();

router.use(protect);

/**
 * @swagger
 * /api/reuniones:
 *   get:
 *     summary: Obtener todas las reuniones
 *     tags: [Reuniones]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de reuniones
 */
router.get('/', getReuniones);

router.use(authorize('Administrador', 'Responsable'));

/**
 * @swagger
 * /api/reuniones:
 *   post:
 *     summary: Crear una nueva reunión
 *     tags: [Reuniones]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *     responses:
 *       201:
 *         description: Reunión creada exitosamente
 */
router.post('/', validate(reunionSchema), createReunion);

/**
 * @swagger
 * /api/reuniones/{id}:
 *   put:
 *     summary: Actualizar una reunión
 *     tags: [Reuniones]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Reunión actualizada
 */
router.put('/:id', updateReunion);

/**
 * @swagger
 * /api/reuniones/{id}:
 *   delete:
 *     summary: Eliminar una reunión
 *     tags: [Reuniones]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Reunión eliminada
 */
router.delete('/:id', deleteReunion);

export default router;
