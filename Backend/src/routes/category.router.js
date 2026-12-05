import express from 'express'
import {
    getAllCategories,
    getCategoryById,
    createCategory,
    updateCategoryById,
    deleteCategoryById
} from '../controllers/category.controller.js'
import authMiddleware from '../middlewares/auth.middleware.js'
import { validateBody, validateObjectIdParam } from '../middlewares/validation.middleware.js'

const category_router = express.Router()

category_router.use(authMiddleware)

/**
 * @openapi
 * /api/categories:
 *   get:
 *     summary: Lista las categorias del usuario autenticado
 *     tags: [Categories]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista de categorias del usuario
 *       401:
 *         $ref: '#/components/responses/Unauthorized401'
 */
category_router.get('/', getAllCategories)

/**
 * @openapi
 * /api/categories/{category_id}:
 *   get:
 *     summary: Obtiene una categoria por ID junto con sus tareas asociadas
 *     tags: [Categories]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: category_id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Detalle de categoria y tareas asociadas
 *       404:
 *         $ref: '#/components/responses/NotFound404'
 */
category_router.get('/:category_id', validateObjectIdParam('category_id'), getCategoryById)

/**
 * @openapi
 * /api/categories:
 *   post:
 *     summary: Crea una nueva categoria
 *     tags: [Categories]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [nombre]
 *             properties:
 *               nombre: { type: string, maxLength: 40, example: Trabajo }
 *               descripcion: { type: string, maxLength: 200, example: Tareas laborales y reuniones }
 *               color: { type: string, example: '#481A54' }
 *     responses:
 *       201:
 *         description: Categoria creada correctamente
 */
category_router.post(
    '/',
    validateBody({
        nombre: { required: true, type: 'string', minLength: 2, maxLength: 40, requiredMessage: 'El nombre de la categoria es requerido' },
        descripcion: { required: false, type: 'string', maxLength: 200 },
        color: { required: false, type: 'string', isHexColor: true }
    }),
    createCategory
)

/**
 * @openapi
 * /api/categories/{category_id}:
 *   put:
 *     summary: Actualiza una categoria existente
 *     tags: [Categories]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: category_id
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [nombre]
 *             properties:
 *               nombre: { type: string, maxLength: 40 }
 *               descripcion: { type: string, maxLength: 200 }
 *               color: { type: string }
 *     responses:
 *       200:
 *         description: Categoria actualizada correctamente
 */
category_router.put(
    '/:category_id',
    validateObjectIdParam('category_id'),
    validateBody({
        nombre: { required: true, type: 'string', minLength: 2, maxLength: 40, requiredMessage: 'El nombre de la categoria es requerido' },
        descripcion: { required: false, type: 'string', maxLength: 200 },
        color: { required: false, type: 'string', isHexColor: true }
    }),
    updateCategoryById
)

/**
 * @openapi
 * /api/categories/{category_id}:
 *   delete:
 *     summary: Elimina una categoria sin tareas asociadas
 *     tags: [Categories]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: category_id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Categoria eliminada correctamente
 *       409:
 *         description: No se puede eliminar porque tiene tareas asociadas
 */
category_router.delete('/:category_id', validateObjectIdParam('category_id'), deleteCategoryById)

export default category_router
