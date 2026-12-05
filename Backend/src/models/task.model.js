import mongoose from 'mongoose'
import { CATEGORY_COLLECTION_NAME } from './category.model.js'
import { USER_COLLECTION_NAME } from './user.model.js'

const taskSchema = new mongoose.Schema(
    {
        titulo: {
            type: String,
            required: true,
            trim: true,
            maxlength: 80
        },
        descripcion: {
            type: String,
            trim: true,
            maxlength: 500,
            default: ''
        },
        estado: {
            type: String,
            enum: ['pendiente', 'en_progreso', 'completada'],
            default: 'pendiente'
        },
        prioridad: {
            type: String,
            enum: ['baja', 'media', 'alta'],
            default: 'media'
        },
        fecha_limite: {
            type: Date,
            default: null
        },
        fk_id_categoria: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            ref: CATEGORY_COLLECTION_NAME
        },
        fk_id_usuario: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            ref: USER_COLLECTION_NAME
        },
        fecha_creacion: {
            type: Date,
            default: Date.now
        }
    }
)

export const TASK_COLLECTION_NAME = 'Tarea'
const Task = mongoose.model(TASK_COLLECTION_NAME, taskSchema)

export default Task
