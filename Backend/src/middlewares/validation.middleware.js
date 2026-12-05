import mongoose from 'mongoose'
import ServerError from '../utils/error.util.js'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const HEX_COLOR_REGEX = /^#([0-9A-Fa-f]{6}|[0-9A-Fa-f]{3})$/

/*
Middleware de validacion de parametros de ruta (ObjectId de MongoDB).
Evita que un id malformado llegue a Mongoose y dispare un 500 CastError.
*/
export function validateObjectIdParam(param_name) {
    return function (request, response, next) {
        const value = request.params[param_name]
        if (!value || !mongoose.Types.ObjectId.isValid(value)) {
            return next(new ServerError(`El parametro '${param_name}' no es un ID valido`, 400))
        }
        next()
    }
}

/*
Middleware factory de validacion de inputs del body.
Recibe un objeto `rules` donde cada clave es un campo esperado en `request.body`.
*/
export function validateBody(rules) {
    return function (request, response, next) {
        if (!request.body || typeof request.body !== 'object' || Array.isArray(request.body)) {
            return next(new ServerError('El cuerpo de la peticion debe ser un objeto JSON valido', 400))
        }

        for (const [field, rule] of Object.entries(rules)) {
            const rawValue = request.body[field]
            const isMissing = rawValue === undefined || rawValue === null || (typeof rawValue === 'string' && rawValue.trim() === '')

            if (rule.required && isMissing) {
                return next(new ServerError(rule.requiredMessage || `El campo '${field}' es requerido`, 400))
            }

            if (rawValue === undefined || rawValue === null || rawValue === '') {
                continue
            }

            if (rule.type === 'string' && typeof rawValue !== 'string') {
                return next(new ServerError(`El campo '${field}' debe ser un texto`, 400))
            }

            const value = typeof rawValue === 'string' ? rawValue.trim() : rawValue

            if (rule.minLength && typeof value === 'string' && value.length < rule.minLength) {
                return next(new ServerError(`El campo '${field}' debe tener al menos ${rule.minLength} caracteres`, 400))
            }

            if (rule.maxLength && typeof value === 'string' && value.length > rule.maxLength) {
                return next(new ServerError(`El campo '${field}' no puede superar los ${rule.maxLength} caracteres`, 400))
            }

            if (rule.isEmail && (typeof value !== 'string' || !EMAIL_REGEX.test(value))) {
                return next(new ServerError('Email is incorrect', 400))
            }

            if (rule.enum && !rule.enum.includes(value)) {
                return next(new ServerError(`El campo '${field}' debe ser uno de: ${rule.enum.join(', ')}`, 400))
            }

            if (rule.isObjectId && !mongoose.Types.ObjectId.isValid(value)) {
                return next(new ServerError(`El campo '${field}' no es un ID valido`, 400))
            }

            if (rule.isHexColor && !HEX_COLOR_REGEX.test(value)) {
                return next(new ServerError(`El campo '${field}' debe ser un color hexadecimal valido (ej. #481A54)`, 400))
            }

            if (rule.isDate) {
                const parsedDate = new Date(value)
                if (Number.isNaN(parsedDate.getTime())) {
                    return next(new ServerError(`El campo '${field}' debe ser una fecha valida`, 400))
                }
            }
        }

        next()
    }
}
