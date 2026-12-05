import path from 'path'
import { fileURLToPath } from 'url'
import swaggerJSDoc from 'swagger-jsdoc'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const openapiDefinition = {
    openapi: '3.1.0',
    info: {
        title: 'API TaskFlow - Trabajo Integrador Final',
        version: '1.0.0',
        description:
            'API REST de gestion de tareas y categorias con autenticacion JWT, verificacion por email y arquitectura en capas.\n\n' +
            '**Formato de respuesta uniforme**\n\n' +
            '- Exito: `{ ok: true, status, message, data? }`\n' +
            '- Error: `{ ok: false, status, message }`\n'
    },
    servers: [
        {
            url: 'http://localhost:8080',
            description: 'Servidor local'
        }
    ],
    tags: [
        { name: 'Auth', description: 'Registro, login, verificacion de email y restablecimiento de contrasena' },
        { name: 'Users', description: 'Perfil del usuario autenticado' },
        { name: 'Categories', description: 'CRUD de categorias (requiere JWT Bearer)' },
        { name: 'Tasks', description: 'CRUD de tareas vinculadas a categorias (requiere JWT Bearer)' }
    ],
    components: {
        securitySchemes: {
            bearerAuth: {
                type: 'http',
                scheme: 'bearer',
                bearerFormat: 'JWT'
            }
        },
        schemas: {
            ErrorResponse: {
                type: 'object',
                properties: {
                    ok: { type: 'boolean', example: false },
                    status: { type: 'integer' },
                    message: { type: 'string' }
                }
            }
        },
        responses: {
            BadRequest400: {
                description: 'Datos invalidos o faltantes',
                content: {
                    'application/json': {
                        schema: { $ref: '#/components/schemas/ErrorResponse' }
                    }
                }
            },
            Unauthorized401: {
                description: 'Token faltante, invalido o expirado',
                content: {
                    'application/json': {
                        schema: { $ref: '#/components/schemas/ErrorResponse' }
                    }
                }
            },
            Forbidden403: {
                description: 'Cuenta no verificada o desactivada',
                content: {
                    'application/json': {
                        schema: { $ref: '#/components/schemas/ErrorResponse' }
                    }
                }
            },
            NotFound404: {
                description: 'Recurso no encontrado',
                content: {
                    'application/json': {
                        schema: { $ref: '#/components/schemas/ErrorResponse' }
                    }
                }
            }
        }
    }
}

const routesGlob = path
    .join(__dirname, '..', 'routes', '*.js')
    .split(path.sep)
    .join('/')

const openapiSpec = swaggerJSDoc({
    definition: openapiDefinition,
    apis: [routesGlob]
})

export default openapiSpec
