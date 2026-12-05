import task_repository from '../repositories/task.repository.js'
import category_repository from '../repositories/category.repository.js'
import ServerError from '../utils/error.util.js'

export async function getAllTasksByUserId(user_id, filters = {}) {
    return await task_repository.getAllByUserId(user_id, filters)
}

export async function getTaskById(task_id, user_id) {
    const task = await task_repository.getByIdAndUserId(task_id, user_id)
    if (!task) {
        throw new ServerError('Tarea no encontrada', 404)
    }
    return task
}

export async function createTask({ titulo, descripcion, estado, prioridad, fecha_limite, fk_id_categoria, user_id }) {
    if (!titulo || !titulo.trim()) {
        throw new ServerError('El titulo de la tarea es requerido', 400)
    }
    if (!fk_id_categoria) {
        throw new ServerError('La categoria es requerida', 400)
    }

    const category = await category_repository.getByIdAndUserId(fk_id_categoria, user_id)
    if (!category) {
        throw new ServerError('La categoria seleccionada no existe', 404)
    }

    return await task_repository.create({
        titulo: titulo.trim(),
        descripcion: descripcion ? descripcion.trim() : '',
        estado: estado || 'pendiente',
        prioridad: prioridad || 'media',
        fecha_limite: fecha_limite ? new Date(fecha_limite) : null,
        fk_id_categoria,
        fk_id_usuario: user_id
    })
}

export async function updateTask(task_id, user_id, { titulo, descripcion, estado, prioridad, fecha_limite, fk_id_categoria }) {
    const existing_task = await task_repository.getByIdAndUserId(task_id, user_id)
    if (!existing_task) {
        throw new ServerError('Tarea no encontrada', 404)
    }

    if (fk_id_categoria !== undefined) {
        const category = await category_repository.getByIdAndUserId(fk_id_categoria, user_id)
        if (!category) {
            throw new ServerError('La categoria seleccionada no existe', 404)
        }
    }

    const update_data = {}
    if (titulo !== undefined) update_data.titulo = titulo.trim()
    if (descripcion !== undefined) update_data.descripcion = descripcion.trim()
    if (estado !== undefined) update_data.estado = estado
    if (prioridad !== undefined) update_data.prioridad = prioridad
    if (fecha_limite !== undefined) {
        update_data.fecha_limite = fecha_limite ? new Date(fecha_limite) : null
    }
    if (fk_id_categoria !== undefined) update_data.fk_id_categoria = fk_id_categoria

    return await task_repository.updateById(task_id, update_data)
}

export async function deleteTask(task_id, user_id) {
    const existing_task = await task_repository.getByIdAndUserId(task_id, user_id)
    if (!existing_task) {
        throw new ServerError('Tarea no encontrada', 404)
    }

    await task_repository.deleteById(task_id)
    return existing_task
}
