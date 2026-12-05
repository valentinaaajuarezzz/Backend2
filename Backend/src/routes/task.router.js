import express from 'express'
import {
    getAllTasks,
    getTaskById,
    createTask,
    updateTaskById,
    deleteTaskById
} from '../controllers/task.controller.js'
import authMiddleware from '../middlewares/auth.middleware.js'
import { validateBody, validateObjectIdParam } from '../middlewares/validation.middleware.js'

const task_router = express.Router()

task_router.use(authMiddleware)

/**
 * @openapi
 * /api/tasks:
 *   get:
 *     summary: Lista las tareas del usuario autenticado (con filtros opcionales y categoria populada)
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: estado
 *         schema: { type: string, enum: [pendiente, en_progreso, completada] }
 *       - in: query
 *         name: prioridad
 *         schema: { type: string, enum: [baja, media, alta] }
 *       - in: query
 *         name: category_id
 *         schema: { type: string }
 *       - in: query
 *         name: search
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Lista de tareas obtenida correctamente
 */
task_router.get('/', getAllTasks)

/**
 * @openapi
 * /api/tasks/{task_id}:
 *   get:
 *     summary: Obtiene el detalle de una tarea por ID
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: task_id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Tarea encontrada
 *       404:
 *         $ref: '#/components/responses/NotFound404'
 */
task_router.get('/:task_id', validateObjectIdParam('task_id'), getTaskById)

/**
 * @openapi
 * /api/tasks:
 *   post:
 *     summary: Crea una nueva tarea asociada a una categoria
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [titulo, fk_id_categoria]
 *             properties:
 *               titulo: { type: string, maxLength: 80, example: Entregar trabajo integrador }
 *               descripcion: { type: string, maxLength: 500 }
 *               estado: { type: string, enum: [pendiente, en_progreso, completada] }
 *               prioridad: { type: string, enum: [baja, media, alta] }
 *               fecha_limite: { type: string, format: date-time }
 *               fk_id_categoria: { type: string }
 *     responses:
 *       201:
 *         description: Tarea creada correctamente
 */
task_router.post(
    '/',
    validateBody({
        titulo: { required: true, type: 'string', minLength: 2, maxLength: 80, requiredMessage: 'El titulo de la tarea es requerido' },
        descripcion: { required: false, type: 'string', maxLength: 500 },
        estado: { required: false, type: 'string', enum: ['pendiente', 'en_progreso', 'completada'] },
        prioridad: { required: false, type: 'string', enum: ['baja', 'media', 'alta'] },
        fecha_limite: { required: false, isDate: true },
        fk_id_categoria: { required: true, type: 'string', isObjectId: true, requiredMessage: 'La categoria es requerida' }
    }),
    createTask
)

/**
 * @openapi
 * /api/tasks/{task_id}:
 *   put:
 *     summary: Actualiza una tarea existente
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: task_id
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               titulo: { type: string, maxLength: 80 }
 *               descripcion: { type: string, maxLength: 500 }
 *               estado: { type: string, enum: [pendiente, en_progreso, completada] }
 *               prioridad: { type: string, enum: [baja, media, alta] }
 *               fecha_limite: { type: string, format: date-time }
 *               fk_id_categoria: { type: string }
 *     responses:
 *       200:
 *         description: Tarea actualizada correctamente
 */
task_router.put(
    '/:task_id',
    validateObjectIdParam('task_id'),
    validateBody({
        titulo: { required: false, type: 'string', minLength: 2, maxLength: 80 },
        descripcion: { required: false, type: 'string', maxLength: 500 },
        estado: { required: false, type: 'string', enum: ['pendiente', 'en_progreso', 'completada'] },
        prioridad: { required: false, type: 'string', enum: ['baja', 'media', 'alta'] },
        fecha_limite: { required: false, isDate: true },
        fk_id_categoria: { required: false, type: 'string', isObjectId: true }
    }),
    updateTaskById
)

/**
 * @openapi
 * /api/tasks/{task_id}:
 *   delete:
 *     summary: Elimina una tarea por ID
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: task_id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Tarea eliminada correctamente
 */
task_router.delete('/:task_id', validateObjectIdParam('task_id'), deleteTaskById)

export default task_router
