import express from 'express'
import { getMe } from '../controllers/user.controller.js'
import authMiddleware from '../middlewares/auth.middleware.js'

const user_router = express.Router()

/**
 * @openapi
 * /api/users/me:
 *   get:
 *     summary: Obtiene el perfil del usuario autenticado
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Perfil del usuario autenticado (sin hash de contrasena)
 *       401:
 *         $ref: '#/components/responses/Unauthorized401'
 */
user_router.get('/me', authMiddleware, getMe)

export default user_router
