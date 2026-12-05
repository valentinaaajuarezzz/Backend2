import express from 'express'
import {
    login,
    register,
    verifyEmail,
    resendVerificationEmail,
    forgotPassword,
    resetPassword
} from '../controllers/auth.controller.js'
import { validateBody } from '../middlewares/validation.middleware.js'

const auth_router = express.Router()

/**
 * @openapi
 * /api/auth/register:
 *   post:
 *     summary: Registra un usuario y envia el mail de verificacion
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [username, email, password]
 *             properties:
 *               username: { type: string, example: maria }
 *               email: { type: string, format: email, example: maria@mail.com }
 *               password: { type: string, example: secreto123 }
 *     responses:
 *       201:
 *         description: Usuario registrado y mail de verificacion enviado
 *       400:
 *         $ref: '#/components/responses/BadRequest400'
 */
auth_router.post(
    '/register',
    validateBody({
        username: { required: true, type: 'string', minLength: 2, maxLength: 60, requiredMessage: 'Email, password and username is required' },
        email: { required: true, type: 'string', isEmail: true, requiredMessage: 'Email, password and username is required' },
        password: { required: true, type: 'string', minLength: 6, requiredMessage: 'Email, password and username is required' }
    }),
    register
)

/**
 * @openapi
 * /api/auth/login:
 *   post:
 *     summary: Inicia sesion y devuelve el token JWT con expiracion
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email: { type: string, format: email, example: maria@mail.com }
 *               password: { type: string, example: secreto123 }
 *     responses:
 *       200:
 *         description: Login exitoso con token JWT Bearer
 *       400:
 *         $ref: '#/components/responses/BadRequest400'
 *       401:
 *         $ref: '#/components/responses/Unauthorized401'
 *       403:
 *         $ref: '#/components/responses/Forbidden403'
 */
auth_router.post(
    '/login',
    validateBody({
        email: { required: true, type: 'string', isEmail: true, requiredMessage: 'Email and password are required' },
        password: { required: true, type: 'string', requiredMessage: 'Email and password are required' }
    }),
    login
)

/**
 * @openapi
 * /api/auth/verify-email:
 *   get:
 *     summary: Verifica el email del usuario mediante token
 *     tags: [Auth]
 *     parameters:
 *       - in: query
 *         name: verification_token
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Usuario verificado exitosamente
 *       400:
 *         $ref: '#/components/responses/BadRequest400'
 */
auth_router.get('/verify-email', verifyEmail)

/**
 * @openapi
 * /api/auth/verify-email/{email}/resend:
 *   get:
 *     summary: Reenvia el mail de verificacion
 *     tags: [Auth]
 *     parameters:
 *       - in: path
 *         name: email
 *         required: true
 *         schema: { type: string, format: email }
 *     responses:
 *       200:
 *         description: Respuesta uniforme anti-enumeracion
 */
auth_router.get('/verify-email/:email/resend', resendVerificationEmail)

/**
 * @openapi
 * /api/auth/forgot-password:
 *   post:
 *     summary: Solicita el mail para restablecer la contrasena
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email]
 *             properties:
 *               email: { type: string, format: email, example: maria@mail.com }
 *     responses:
 *       200:
 *         description: Respuesta uniforme anti-enumeracion
 */
auth_router.post(
    '/forgot-password',
    validateBody({
        email: { required: true, type: 'string', isEmail: true }
    }),
    forgotPassword
)

/**
 * @openapi
 * /api/auth/reset-password:
 *   post:
 *     summary: Restablece la contrasena usando el token enviado por email
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [reset_token, password]
 *             properties:
 *               reset_token: { type: string }
 *               password: { type: string, example: nuevaPass123 }
 *     responses:
 *       200:
 *         description: Contrasena restablecida exitosamente
 */
auth_router.post(
    '/reset-password',
    validateBody({
        reset_token: { required: true, type: 'string', requiredMessage: 'Token de restablecimiento requerido' },
        password: { required: true, type: 'string', minLength: 6, requiredMessage: 'La nueva contrasena es requerida' }
    }),
    resetPassword
)

export default auth_router
