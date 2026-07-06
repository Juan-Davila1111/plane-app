import express from 'express';
import {
  getTemas,
  getTemaById,
  createTema,
  updateTema,
  deleteTema,
  searchTemas,
  getStats,
} from '../controllers/temaController';
import { protect, authorize } from '../middlewares/authMiddleware';
import { validate, temaSchema } from '../validators';

const router = express.Router();

router.use(protect);

/**
 * @swagger
 * /api/temas:
 *   get:
 *     summary: Obtener todos los temas con filtros y paginación
 *     tags: [Temas]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *       - in: query
 *         name: sort
 *         schema:
 *           type: string
 *       - in: query
 *         name: dimension
 *         schema:
 *           type: string
 *       - in: query
 *         name: estado
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Lista de temas paginada
 */
router.get('/', getTemas);

/**
 * @swagger
 * /api/temas/search:
 *   get:
 *     summary: Buscar temas
 *     tags: [Temas]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: q
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Resultados de búsqueda
 */
router.get('/search', searchTemas);

/**
 * @swagger
 * /api/temas/stats:
 *   get:
 *     summary: Obtener estadísticas
 *     tags: [Temas]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Estadísticas
 */
router.get('/stats', getStats);

/**
 * @swagger
 * /api/temas/{id}:
 *   get:
 *     summary: Obtener un tema por ID
 *     tags: [Temas]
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
 *         description: Tema encontrado
 */
router.get('/:id', getTemaById);

router.use(authorize('Administrador', 'Responsable'));

/**
 * @swagger
 * /api/temas:
 *   post:
 *     summary: Crear un nuevo tema
 *     tags: [Temas]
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
 *         description: Tema creado exitosamente
 */
router.post('/', validate(temaSchema), createTema);

/**
 * @swagger
 * /api/temas/{id}:
 *   put:
 *     summary: Actualizar un tema
 *     tags: [Temas]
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
 *         description: Tema actualizado
 */
router.put('/:id', updateTema);

/**
 * @swagger
 * /api/temas/{id}:
 *   delete:
 *     summary: Eliminar un tema
 *     tags: [Temas]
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
 *         description: Tema eliminado
 */
router.delete('/:id', deleteTema);

export default router;
