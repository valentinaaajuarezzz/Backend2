import RequestLog from '../models/requestLog.model.js'
import { encryptLogBody } from '../utils/logger-crypto.util.js'
import ENVIRONMENT from '../config/environment.config.js'

const LOG_BODY_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE'])
const USER_AGENT_MAX_LENGTH = 512
const LOG_BODY_EXCLUDED_PREFIXES = ['/api/auth']

function normalizarPath(path) {
    const sin_query = path.split('?')[0]
    const sin_slash_final = sin_query.replace(/\/+$/, '')
    return sin_slash_final.toLowerCase()
}

function esRutaSensible(path) {
    const path_normalizado = normalizarPath(path)
    return LOG_BODY_EXCLUDED_PREFIXES.some(prefijo => {
        return path_normalizado === prefijo || path_normalizado.startsWith(prefijo + '/')
    })
}

function shouldLogBody(metodo, path) {
    if (!LOG_BODY_METHODS.has(metodo)) {
        return false
    }
    if (esRutaSensible(path)) {
        return false
    }
    return true
}

let key_warning_emitido = false

function obtenerBodyEncriptado(request) {
    if (!shouldLogBody(request.method, request.originalUrl)) {
        return null
    }
    if (!request.body || Object.keys(request.body).length === 0) {
        return null
    }
    if (!ENVIRONMENT.LOGGER_PRIVATE_KEY) {
        if (!key_warning_emitido) {
            console.warn('[Logger]: Hay bodies que no se registran porque LOGGER_PRIVATE_KEY no esta definida en el .env')
            key_warning_emitido = true
        }
        return null
    }

    try {
        return encryptLogBody(request.body)
    } catch (error) {
        console.error('[Logger]: Error encriptando el body:', error.message)
        return null
    }
}

function loggerMiddleware(request, response, next) {
    const inicio = Date.now()

    response.on('finish', () => {
        try {
            const ip = request.headers['x-forwarded-for']?.split(',')[0].trim() || request.ip || '127.0.0.1'
            const ruta = request.originalUrl.split('?')[0]
            const user_agent_header = request.headers['user-agent']
            const user_agent = user_agent_header
                ? user_agent_header.slice(0, USER_AGENT_MAX_LENGTH)
                : null

            RequestLog.create({
                ip,
                user_agent,
                url: esRutaSensible(ruta) ? ruta : request.originalUrl,
                endpoint: ruta,
                metodo: request.method,
                fk_id_usuario: request.user?.id ?? null,
                status_code: response.statusCode,
                body_encriptado: obtenerBodyEncriptado(request),
                tiempo_ejecucion_ms: Date.now() - inicio,
                timestamp: new Date()
            }).catch(error => {
                console.error('[Logger]: Error guardando el log de la consulta:', error.message)
            })
        } catch (error) {
            console.error('[Logger]: Error armando el log de la consulta:', error.message)
        }
    })

    next()
}

export default loggerMiddleware
export { shouldLogBody }
