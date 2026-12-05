import { apiRequest } from './apiClient'

export async function getAllCategories() {
    return await apiRequest('/api/categories', { auth: true })
}

export async function getCategoryById(category_id) {
    return await apiRequest(`/api/categories/${category_id}`, { auth: true })
}

export async function createCategory({ nombre, descripcion, color }) {
    return await apiRequest('/api/categories', {
        method: 'POST',
        auth: true,
        body: { nombre, descripcion, color }
    })
}

export async function updateCategory(category_id, { nombre, descripcion, color }) {
    return await apiRequest(`/api/categories/${category_id}`, {
        method: 'PUT',
        auth: true,
        body: { nombre, descripcion, color }
    })
}

export async function deleteCategory(category_id) {
    return await apiRequest(`/api/categories/${category_id}`, {
        method: 'DELETE',
        auth: true
    })
}
