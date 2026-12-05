import * as category_services from '../services/category.services.js'

export async function getAllCategories(request, response) {
    const categories = await category_services.getAllCategoriesByUserId(request.user.id)

    return response.status(200).send({
        ok: true,
        status: 200,
        message: 'Categorias obtenidas correctamente',
        data: {
            categories
        }
    })
}

export async function getCategoryById(request, response) {
    const { category_id } = request.params
    const { category, tasks } = await category_services.getCategoryById(category_id, request.user.id)

    return response.status(200).send({
        ok: true,
        status: 200,
        message: 'Categoria obtenida correctamente',
        data: {
            category,
            tasks
        }
    })
}

export async function createCategory(request, response) {
    const { nombre, descripcion, color } = request.body

    const category_created = await category_services.createCategory({
        nombre,
        descripcion,
        color,
        user_id: request.user.id
    })

    return response.status(201).send({
        ok: true,
        status: 201,
        message: 'Categoria creada correctamente',
        data: {
            category_created
        }
    })
}

export async function updateCategoryById(request, response) {
    const { category_id } = request.params
    const { nombre, descripcion, color } = request.body

    const category_updated = await category_services.updateCategory(
        category_id,
        request.user.id,
        { nombre, descripcion, color }
    )

    return response.status(200).send({
        ok: true,
        status: 200,
        message: 'Categoria actualizada correctamente',
        data: {
            category_updated
        }
    })
}

export async function deleteCategoryById(request, response) {
    const { category_id } = request.params

    const category_deleted = await category_services.deleteCategory(category_id, request.user.id)

    return response.status(200).send({
        ok: true,
        status: 200,
        message: 'Categoria eliminada correctamente',
        data: {
            category_deleted
        }
    })
}
