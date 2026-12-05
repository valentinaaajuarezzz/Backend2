import mongoose from 'mongoose'
import { USER_COLLECTION_NAME } from './user.model.js'

const categorySchema = new mongoose.Schema(
    {
        nombre: {
            type: String,
            required: true,
            trim: true,
            maxlength: 40
        },
        descripcion: {
            type: String,
            trim: true,
            maxlength: 200,
            default: ''
        },
        color: {
            type: String,
            trim: true,
            default: '#481A54'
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

export const CATEGORY_COLLECTION_NAME = 'Categoria'
const Category = mongoose.model(CATEGORY_COLLECTION_NAME, categorySchema)

export default Category
