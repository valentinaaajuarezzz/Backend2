import * as task_services from '../services/task.services.js'

export async function getAllTasks(request, response) {
    const { estado, prioridad, category_id, search } = request.query

    const tasks = await task_services.getAllTasksByUserId(request.user.id, {
        estado,
        prioridad,
        category_id,
        search
    })

    return response.status(200).send({
        ok: true,
        status: 200,
        message: 'Tareas obtenidas correctamente',
        data: {
            tasks
        }
    })
}

export async function getTaskById(request, response) {
    const { task_id } = request.params

    const task = await task_services.getTaskById(task_id, request.user.id)

    return response.status(200).send({
        ok: true,
        status: 200,
        message: 'Tarea obtenida correctamente',
        data: {
            task
        }
    })
}

export async function createTask(request, response) {
    const { titulo, descripcion, estado, prioridad, fecha_limite, fk_id_categoria } = request.body

    const task_created = await task_services.createTask({
        titulo,
        descripcion,
        estado,
        prioridad,
        fecha_limite,
        fk_id_categoria,
        user_id: request.user.id
    })

    return response.status(201).send({
        ok: true,
        status: 201,
        message: 'Tarea creada correctamente',
        data: {
            task_created
        }
    })
}

export async function updateTaskById(request, response) {
    const { task_id } = request.params
    const { titulo, descripcion, estado, prioridad, fecha_limite, fk_id_categoria } = request.body

    const task_updated = await task_services.updateTask(
        task_id,
        request.user.id,
        { titulo, descripcion, estado, prioridad, fecha_limite, fk_id_categoria }
    )

    return response.status(200).send({
        ok: true,
        status: 200,
        message: 'Tarea actualizada correctamente',
        data: {
            task_updated
        }
    })
}

export async function deleteTaskById(request, response) {
    const { task_id } = request.params

    const task_deleted = await task_services.deleteTask(task_id, request.user.id)

    return response.status(200).send({
        ok: true,
        status: 200,
        message: 'Tarea eliminada correctamente',
        data: {
            task_deleted
        }
    })
}
