import express from 'express';
import {
  getResponsables,
  createResponsable,
  updateResponsable,
  deleteResponsable,
  searchResponsables,
} from '../controllers/responsableController';
import { protect, authorize } from '../middlewares/authMiddleware';
import { validate, responsableSchema } from '../validators';

const router = express.Router();

router.use(protect);

/**
 * @swagger
 * /api/responsables:
 *   get:
 *     summary: Obtener todos los responsables
 *     tags: [Responsables]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de responsables
 */
router.get('/', getResponsables);
router.get('/search', searchResponsables);

router.use(authorize('Administrador'));

/**
 * @swagger
 * /api/responsables:
 *   post:
 *     summary: Crear un nuevo responsable
 *     tags: [Responsables]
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
 *         description: Responsable creado exitosamente
 */
router.post('/', validate(responsableSchema), createResponsable);

/**
 * @swagger
 * /api/responsables/{id}:
 *   put:
 *     summary: Actualizar un responsable
 *     tags: [Responsables]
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
 *         description: Responsable actualizado
 */
router.put('/:id', updateResponsable);

/**
 * @swagger
 * /api/responsables/{id}:
 *   delete:
 *     summary: Eliminar un responsable
 *     tags: [Responsables]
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
 *         description: Responsable eliminado
 */
router.delete('/:id', deleteResponsable);

export default router;
