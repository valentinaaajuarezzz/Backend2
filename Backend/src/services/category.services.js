import category_repository from '../repositories/category.repository.js'
import task_repository from '../repositories/task.repository.js'
import ServerError from '../utils/error.util.js'

export async function getAllCategoriesByUserId(user_id) {
    const categories = await category_repository.getAllByUserId(user_id)

    const categories_with_count = await Promise.all(
        categories.map(async category => {
            const tasks_count = await task_repository.countByCategoryId(category._id, user_id)
            return {
                ...category.toObject(),
                tasks_count
            }
        })
    )

    return categories_with_count
}

export async function getCategoryById(category_id, user_id) {
    const category = await category_repository.getByIdAndUserId(category_id, user_id)
    if (!category) {
        throw new ServerError('Categoria no encontrada', 404)
    }

    const tasks = await task_repository.getByCategoryId(category._id, user_id)
    return {
        category,
        tasks
    }
}

export async function createCategory({ nombre, descripcion, color, user_id }) {
    if (!nombre || !nombre.trim()) {
        throw new ServerError('El nombre de la categoria es requerido', 400)
    }

    const existing = await category_repository.getByNameAndUserId(nombre.trim(), user_id)
    if (existing) {
        throw new ServerError('Ya existe una categoria con ese nombre', 409)
    }

    return await category_repository.create({
        nombre: nombre.trim(),
        descripcion: descripcion ? descripcion.trim() : '',
        color: color || '#481A54',
        fk_id_usuario: user_id
    })
}

export async function updateCategory(category_id, user_id, { nombre, descripcion, color }) {
    const existing_category = await category_repository.getByIdAndUserId(category_id, user_id)
    if (!existing_category) {
        throw new ServerError('Categoria no encontrada', 404)
    }

    if (nombre && nombre.trim().toLowerCase() !== existing_category.nombre.toLowerCase()) {
        const duplicated = await category_repository.getByNameAndUserId(nombre.trim(), user_id)
        if (duplicated && String(duplicated._id) !== String(category_id)) {
            throw new ServerError('Ya existe otra categoria con ese nombre', 409)
        }
    }

    const update_data = {}
    if (nombre !== undefined) update_data.nombre = nombre.trim()
    if (descripcion !== undefined) update_data.descripcion = descripcion.trim()
    if (color !== undefined) update_data.color = color

    return await category_repository.updateById(category_id, update_data)
}

export async function deleteCategory(category_id, user_id) {
    const existing_category = await category_repository.getByIdAndUserId(category_id, user_id)
    if (!existing_category) {
        throw new ServerError('Categoria no encontrada', 404)
    }

    const tasks_count = await task_repository.countByCategoryId(category_id, user_id)
    if (tasks_count > 0) {
        throw new ServerError(
            `No se puede eliminar la categoria porque tiene ${tasks_count} tarea(s) asociada(s)`,
            409
        )
    }

    await category_repository.deleteById(category_id)
    return existing_category
}
