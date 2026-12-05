import mongoose from 'mongoose'
import { USER_COLLECTION_NAME } from './user.model.js'

const requestLog_schema = new mongoose.Schema(
    {
        ip: {
            type: String,
            required: true
        },
        user_agent: {
            type: String,
            default: null
        },
        url: {
            type: String,
            required: true
        },
        endpoint: {
            type: String,
            required: true
        },
        metodo: {
            type: String,
            required: true
        },
        fk_id_usuario: {
            type: mongoose.Schema.Types.ObjectId,
            ref: USER_COLLECTION_NAME,
            default: null
        },
        status_code: {
            type: Number,
            required: true
        },
        body_encriptado: {
            type: String,
            default: null
        },
        tiempo_ejecucion_ms: {
            type: Number,
            required: true
        },
        timestamp: {
            type: Date,
            default: Date.now
        }
    }
)

export const REQUEST_LOG_COLLECTION_NAME = 'RequestLog'
const RequestLog = mongoose.model(REQUEST_LOG_COLLECTION_NAME, requestLog_schema)
export default RequestLog
