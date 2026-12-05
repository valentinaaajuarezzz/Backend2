import React, { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { FaArrowLeft, FaPen, FaTrash } from 'react-icons/fa6'
import useRequest from '../../hooks/useRequest'
import { deleteTask, getTaskById, updateTask } from '../../services/taskService'
import Alert from '../../Components/Alert/Alert'
import '../Dashboard.css'

const STATUS_LABELS = {
  pendiente: 'Pendiente',
  en_progreso: 'En progreso',
  completada: 'Completada'
}

const PRIORITY_LABELS = {
  baja: 'Baja',
  media: 'Media',
  alta: 'Alta'
}

function TaskDetailScreen() {
  const { task_id } = useParams()
  const navigate = useNavigate()
  const { loading, response, error, sendRequest } = useRequest()
  const { loading: updating, error: updateError, sendRequest: sendUpdate } = useRequest()
  const { loading: deleting, error: deleteError, sendRequest: sendDelete } = useRequest()
  const [confirmDelete, setConfirmDelete] = useState(false)

  const loadTask = useCallback(async () => {
    await sendRequest(() => getTaskById(task_id))
  }, [task_id, sendRequest])

  useEffect(() => {
    loadTask()
  }, [loadTask])

  async function handleStatusChange(newStatus) {
    const res = await sendUpdate(() => updateTask(task_id, { estado: newStatus }))
    if (res) {
      await loadTask()
    }
  }

  async function handleDelete() {
    const res = await sendDelete(() => deleteTask(task_id))
    if (res) {
      navigate('/tasks')
    }
  }

  const task = response?.data?.task
  const category = task?.fk_id_categoria

  return (
    <section>
      <div className='page-header'>
        <Link className='btn btn--secondary' to='/tasks'>
          <FaArrowLeft />
          <span>Volver a tareas</span>
        </Link>
      </div>

      {loading && <Alert type='info'>Cargando detalle de la tarea…</Alert>}

      {!loading && error && <Alert type='error'>{error}</Alert>}

      {!loading && !error && task && (
        <div className='detail-card'>
          <div className='detail-card__header'>
            <div>
              <h1 className='page-title'>{task.titulo}</h1>
              <p className='page-subtitle'>
                Creada el {new Date(task.fecha_creacion).toLocaleDateString('es-AR')}
              </p>
            </div>
            <div className='entity-card__meta'>
              <span className={`badge badge--${task.estado}`}>
                {STATUS_LABELS[task.estado] || task.estado}
              </span>
              <span className={`badge badge--${task.prioridad}`}>
                Prioridad {PRIORITY_LABELS[task.prioridad] || task.prioridad}
              </span>
            </div>
          </div>

          <div className='detail-card__body'>
            <div>
              <span className='detail-field__label'>Descripción</span>
              <p className='detail-field__value'>
                {task.descripcion || 'Sin descripción'}
              </p>
            </div>

            <div>
              <span className='detail-field__label'>Categoría</span>
              {category ? (
                <Link className='category-pill' to={`/categories/${category._id}`}>
                  <span
                    className='category-pill__dot'
                    style={{ backgroundColor: category.color || '#481A54' }}
                  />
                  <span>{category.nombre}</span>
                </Link>
              ) : (
                <span className='detail-field__value'>Sin categoría</span>
              )}
            </div>

            <div>
              <span className='detail-field__label'>Fecha límite</span>
              <p className='detail-field__value'>
                {task.fecha_limite
                  ? new Date(task.fecha_limite).toLocaleDateString('es-AR')
                  : 'No definida'}
              </p>
            </div>

            <div>
              <span className='detail-field__label'>Cambiar estado rápido</span>
              <div className='entity-card__meta' style={{ marginTop: 6 }}>
                {['pendiente', 'en_progreso', 'completada'].map((statusKey) => (
                  <button
                    key={statusKey}
                    type='button'
                    className={`btn ${task.estado === statusKey ? 'btn--primary' : 'btn--secondary'}`}
                    disabled={updating || task.estado === statusKey}
                    onClick={() => handleStatusChange(statusKey)}
                  >
                    {STATUS_LABELS[statusKey]}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {(updateError || deleteError) && (
            <div style={{ marginTop: 16 }}>
              <Alert type='error'>{updateError || deleteError}</Alert>
            </div>
          )}

          <div className='detail-actions'>
            <Link className='btn btn--primary' to={`/tasks/${task._id}/edit`}>
              <FaPen />
              <span>Editar tarea</span>
            </Link>
            <button
              type='button'
              className='btn btn--danger'
              onClick={() => setConfirmDelete(true)}
              disabled={deleting}
            >
              <FaTrash />
              <span>Eliminar tarea</span>
            </button>
          </div>

          {confirmDelete && (
            <div className='inline-confirm'>
              <span className='inline-confirm__text'>
                ¿Seguro que querés eliminar esta tarea?
              </span>
              <div className='inline-confirm__buttons'>
                <button
                  type='button'
                  className='btn btn--danger'
                  disabled={deleting}
                  onClick={handleDelete}
                >
                  Confirmar
                </button>
                <button
                  type='button'
                  className='btn btn--secondary'
                  onClick={() => setConfirmDelete(false)}
                >
                  Cancelar
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  )
}

export default TaskDetailScreen
