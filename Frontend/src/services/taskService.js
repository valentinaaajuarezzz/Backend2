import { apiRequest } from './apiClient'

export async function getAllTasks(filters = {}) {
    const params = new URLSearchParams()
    if (filters.estado) params.set('estado', filters.estado)
    if (filters.prioridad) params.set('prioridad', filters.prioridad)
    if (filters.category_id) params.set('category_id', filters.category_id)
    if (filters.search) params.set('search', filters.search)

    const queryString = params.toString()
    const endpoint = queryString ? `/api/tasks?${queryString}` : '/api/tasks'

    return await apiRequest(endpoint, { auth: true })
}

export async function getTaskById(task_id) {
    return await apiRequest(`/api/tasks/${task_id}`, { auth: true })
}

export async function createTask({ titulo, descripcion, estado, prioridad, fecha_limite, fk_id_categoria }) {
    const payload = {
        titulo,
        descripcion,
        estado,
        prioridad,
        fk_id_categoria
    }
    if (fecha_limite) {
        payload.fecha_limite = fecha_limite
    }

    return await apiRequest('/api/tasks', {
        method: 'POST',
        auth: true,
        body: payload
    })
}

export async function updateTask(task_id, { titulo, descripcion, estado, prioridad, fecha_limite, fk_id_categoria }) {
    const payload = {
        titulo,
        descripcion,
        estado,
        prioridad,
        fk_id_categoria,
        fecha_limite: fecha_limite || null
    }

    return await apiRequest(`/api/tasks/${task_id}`, {
        method: 'PUT',
        auth: true,
        body: payload
    })
}

export async function deleteTask(task_id) {
    return await apiRequest(`/api/tasks/${task_id}`, {
        method: 'DELETE',
        auth: true
    })
}
