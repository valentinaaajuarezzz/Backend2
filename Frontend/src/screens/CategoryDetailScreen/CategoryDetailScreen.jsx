import React, { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { FaArrowLeft, FaPen, FaPlus, FaTrash } from 'react-icons/fa6'
import useRequest from '../../hooks/useRequest'
import { deleteCategory, getCategoryById } from '../../services/categoryService'
import Alert from '../../Components/Alert/Alert'
import '../Dashboard.css'

const STATUS_LABELS = {
  pendiente: 'Pendiente',
  en_progreso: 'En progreso',
  completada: 'Completada'
}

function CategoryDetailScreen() {
  const { category_id } = useParams()
  const navigate = useNavigate()
  const { loading, response, error, sendRequest } = useRequest()
  const { loading: deleting, error: deleteError, sendRequest: sendDelete } = useRequest()
  const [confirmDelete, setConfirmDelete] = useState(false)

  useEffect(() => {
    sendRequest(() => getCategoryById(category_id))
  }, [category_id, sendRequest])

  async function handleDelete() {
    const res = await sendDelete(() => deleteCategory(category_id))
    if (res) {
      navigate('/categories')
    }
  }

  const category = response?.data?.category
  const tasks = response?.data?.tasks || []

  return (
    <section>
      <div className='page-header'>
        <Link className='btn btn--secondary' to='/categories'>
          <FaArrowLeft />
          <span>Volver a categorías</span>
        </Link>
      </div>

      {loading && <Alert type='info'>Cargando detalle de la categoría…</Alert>}

      {!loading && error && <Alert type='error'>{error}</Alert>}

      {!loading && !error && category && (
        <div className='detail-card'>
          <div className='detail-card__header'>
            <div>
              <h1 className='page-title'>{category.nombre}</h1>
              <p className='page-subtitle'>
                Creada el {new Date(category.fecha_creacion).toLocaleDateString('es-AR')}
              </p>
            </div>
            <span className='category-pill'>
              <span
                className='category-pill__dot'
                style={{ backgroundColor: category.color || '#481A54' }}
              />
              <span>{category.color || '#481A54'}</span>
            </span>
          </div>

          <div className='detail-card__body'>
            <div>
              <span className='detail-field__label'>Descripción</span>
              <p className='detail-field__value'>
                {category.descripcion || 'Sin descripción'}
              </p>
            </div>

            <div>
              <div className='page-header' style={{ marginBottom: 12 }}>
                <span className='detail-field__label' style={{ marginBottom: 0 }}>
                  Tareas asociadas ({tasks.length})
                </span>
                <Link className='btn btn--primary' to={`/tasks/new?category_id=${category._id}`}>
                  <FaPlus />
                  <span>Agregar tarea</span>
                </Link>
              </div>

              {tasks.length === 0 ? (
                <p className='page-subtitle'>No hay tareas asignadas a esta categoría.</p>
              ) : (
                <div className='cards-grid'>
                  {tasks.map((task) => (
                    <article key={task._id} className='entity-card'>
                      <div className='entity-card__top'>
                        <Link className='entity-card__title' to={`/tasks/${task._id}`}>
                          {task.titulo}
                        </Link>
                        <span className={`badge badge--${task.estado}`}>
                          {STATUS_LABELS[task.estado] || task.estado}
                        </span>
                      </div>
                      <p className='entity-card__desc'>
                        {task.descripcion || 'Sin descripción'}
                      </p>
                    </article>
                  ))}
                </div>
              )}
            </div>
          </div>

          {deleteError && !deleting && (
            <div style={{ marginTop: 16 }}>
              <Alert type='error'>{deleteError}</Alert>
            </div>
          )}

          <div className='detail-actions'>
            <Link className='btn btn--primary' to={`/categories/${category._id}/edit`}>
              <FaPen />
              <span>Editar categoría</span>
            </Link>
            <button
              type='button'
              className='btn btn--danger'
              onClick={() => setConfirmDelete(true)}
              disabled={deleting}
            >
              <FaTrash />
              <span>Eliminar categoría</span>
            </button>
          </div>

          {confirmDelete && (
            <div className='inline-confirm'>
              <span className='inline-confirm__text'>
                ¿Seguro que querés eliminar esta categoría?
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

export default CategoryDetailScreen
