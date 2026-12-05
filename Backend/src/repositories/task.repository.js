import Task from '../models/task.model.js'

class TaskRepository {
    async create({ titulo, descripcion, estado, prioridad, fecha_limite, fk_id_categoria, fk_id_usuario }) {
        const task_created = await Task.create({
            titulo,
            descripcion,
            estado,
            prioridad,
            fecha_limite,
            fk_id_categoria,
            fk_id_usuario
        })
        return await task_created.populate('fk_id_categoria', 'nombre color descripcion')
    }

    async getAllByUserId(user_id, filters = {}) {
        const query = { fk_id_usuario: user_id }

        if (filters.estado) {
            query.estado = filters.estado
        }
        if (filters.prioridad) {
            query.prioridad = filters.prioridad
        }
        if (filters.category_id) {
            query.fk_id_categoria = filters.category_id
        }
        if (filters.search) {
            query.titulo = { $regex: filters.search, $options: 'i' }
        }

        return await Task
            .find(query)
            .populate('fk_id_categoria', 'nombre color descripcion')
            .populate('fk_id_usuario', 'nombre email')
            .sort({ fecha_creacion: -1 })
    }

    async getById(task_id) {
        return await Task
            .findById(task_id)
            .populate('fk_id_categoria', 'nombre color descripcion')
            .populate('fk_id_usuario', 'nombre email')
    }

    async getByIdAndUserId(task_id, user_id) {
        return await Task
            .findOne({ _id: task_id, fk_id_usuario: user_id })
            .populate('fk_id_categoria', 'nombre color descripcion')
            .populate('fk_id_usuario', 'nombre email')
    }

    async countByCategoryId(category_id, user_id) {
        return await Task.countDocuments({
            fk_id_categoria: category_id,
            fk_id_usuario: user_id
        })
    }

    async getByCategoryId(category_id, user_id) {
        return await Task
            .find({ fk_id_categoria: category_id, fk_id_usuario: user_id })
            .populate('fk_id_categoria', 'nombre color descripcion')
            .sort({ fecha_creacion: -1 })
    }

    async updateById(task_id, update_data) {
        return await Task
            .findByIdAndUpdate(
                task_id,
                update_data,
                { new: true, runValidators: true }
            )
            .populate('fk_id_categoria', 'nombre color descripcion')
            .populate('fk_id_usuario', 'nombre email')
    }

    async deleteById(task_id) {
        return await Task.findByIdAndDelete(task_id)
    }
}

const task_repository = new TaskRepository()
export default task_repository
