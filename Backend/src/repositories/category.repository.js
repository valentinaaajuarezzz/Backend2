import Category from '../models/category.model.js'

class CategoryRepository {
    async create({ nombre, descripcion, color, fk_id_usuario }) {
        return await Category.create({
            nombre,
            descripcion,
            color,
            fk_id_usuario
        })
    }

    async getAllByUserId(user_id) {
        return await Category
            .find({ fk_id_usuario: user_id })
            .sort({ fecha_creacion: -1 })
    }

    async getById(category_id) {
        return await Category.findById(category_id)
    }

    async getByIdAndUserId(category_id, user_id) {
        return await Category.findOne({
            _id: category_id,
            fk_id_usuario: user_id
        })
    }

    async getByNameAndUserId(nombre, user_id) {
        return await Category.findOne({
            nombre: { $regex: `^${nombre.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, $options: 'i' },
            fk_id_usuario: user_id
        })
    }

    async updateById(category_id, update_data) {
        return await Category.findByIdAndUpdate(
            category_id,
            update_data,
            { new: true, runValidators: true }
        )
    }

    async deleteById(category_id) {
        return await Category.findByIdAndDelete(category_id)
    }
}

const category_repository = new CategoryRepository()
export default category_repository
