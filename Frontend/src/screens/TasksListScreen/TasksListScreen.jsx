import React, { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router'
import { FaEye, FaPen, FaPlus, FaTrash } from 'react-icons/fa6'
import useRequest from '../../hooks/useRequest'
import { deleteTask, getAllTasks } from '../../services/taskService'
import { getAllCategories } from '../../services/categoryService'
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

function TasksListScreen() {
  const [filters, setFilters] = useState({
    search: '',
    category_id: '',
    estado: '',
    prioridad: ''
  })
  const [confirmId, setConfirmId] = useState(null)

  const { loading, response, error, sendRequest } = useRequest()
  const { response: categoriesResponse, sendRequest: sendCategoriesRequest } = useRequest()
  const { loading: deleting, error: deleteError, sendRequest: sendDeleteRequest } = useRequest()

  const loadTasks = useCallback(async (activeFilters) => {
    await sendRequest(() => getAllTasks(activeFilters))
  }, [sendRequest])

  useEffect(() => {
    sendCategoriesRequest(() => getAllCategories())
  }, [sendCategoriesRequest])

  useEffect(() => {
    loadTasks(filters)
  }, [filters, loadTasks])

  function handleFilterChange(event) {
    const { name, value } = event.target
    setFilters((prev) => ({ ...prev, [name]: value }))
  }

  async function handleConfirmDelete(task_id) {
    const res = await sendDeleteRequest(() => deleteTask(task_id))
    if (res) {
      setConfirmId(null)
      await loadTasks(filters)
    }
  }

  const tasks = response?.data?.tasks || []
  const categories = categoriesResponse?.data?.categories || []

  const totalCount = tasks.length
  const pendingCount = tasks.filter((t) => t.estado === 'pendiente').length
  const inProgressCount = tasks.filter((t) => t.estado === 'en_progreso').length
  const completedCount = tasks.filter((t) => t.estado === 'completada').length

  return (
    <section>
      <div className='page-header'>
        <div>
          <h1 className='page-title'>Mis tareas</h1>
          <p className='page-subtitle'>Administrá tus pendientes y su progreso por categoría</p>
        </div>
        <Link className='btn btn--primary' to='/tasks/new'>
          <FaPlus />
          <span>Nueva tarea</span>
        </Link>
      </div>

      <div className='stats-grid'>
        <div className='stat-card'>
          <span className='stat-card__label'>Total</span>
          <span className='stat-card__value'>{totalCount}</span>
        </div>
        <div className='stat-card'>
          <span className='stat-card__label'>Pendientes</span>
          <span className='stat-card__value'>{pendingCount}</span>
        </div>
        <div className='stat-card'>
          <span className='stat-card__label'>En progreso</span>
          <span className='stat-card__value'>{inProgressCount}</span>
        </div>
        <div className='stat-card'>
          <span className='stat-card__label'>Completadas</span>
          <span className='stat-card__value'>{completedCount}</span>
        </div>
      </div>

      <div className='filters-bar'>
        <input
          type='search'
          name='search'
          className='filters-bar__control'
          placeholder='Buscar por título…'
          value={filters.search}
          onChange={handleFilterChange}
          aria-label='Buscar tareas por titulo'
        />
        <select
          name='category_id'
          className='filters-bar__control'
          value={filters.category_id}
          onChange={handleFilterChange}
          aria-label='Filtrar por categoria'
        >
          <option value=''>Todas las categorías</option>
          {categories.map((cat) => (
            <option key={cat._id} value={cat._id}>
              {cat.nombre}
            </option>
          ))}
        </select>
        <select
          name='estado'
          className='filters-bar__control'
          value={filters.estado}
          onChange={handleFilterChange}
          aria-label='Filtrar por estado'
        >
          <option value=''>Todos los estados</option>
          <option value='pendiente'>Pendiente</option>
          <option value='en_progreso'>En progreso</option>
          <option value='completada'>Completada</option>
        </select>
        <select
          name='prioridad'
          className='filters-bar__control'
          value={filters.prioridad}
          onChange={handleFilterChange}
          aria-label='Filtrar por prioridad'
        >
          <option value=''>Todas las prioridades</option>
          <option value='baja'>Baja</option>
          <option value='media'>Media</option>
          <option value='alta'>Alta</option>
        </select>
      </div>

      {deleteError && !deleting && (
        <div style={{ marginBottom: 16 }}>
          <Alert type='error'>{deleteError}</Alert>
        </div>
      )}

      {loading && <Alert type='info'>Cargando tareas…</Alert>}

      {!loading && error && (
        <div className='card'>
          <Alert type='error'>{error}</Alert>
          <div style={{ marginTop: 12 }}>
            <button type='button' className='btn btn--secondary' onClick={() => loadTasks(filters)}>
              Reintentar
            </button>
          </div>
        </div>
      )}

      {!loading && !error && tasks.length === 0 && (
        <div className='card empty-state'>
          <p>No se encontraron tareas con los filtros seleccionados.</p>
          {categories.length === 0 ? (
            <Link className='btn btn--primary' to='/categories/new'>
              <FaPlus />
              <span>Primero creá una categoría</span>
            </Link>
          ) : (
            <Link className='btn btn--primary' to='/tasks/new'>
              <FaPlus />
              <span>Crear nueva tarea</span>
            </Link>
          )}
        </div>
      )}

      {!loading && !error && tasks.length > 0 && (
        <div className='cards-grid'>
          {tasks.map((task) => {
            const category = task.fk_id_categoria
            return (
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

                <div className='entity-card__meta'>
                  {category && (
                    <Link className='category-pill' to={`/categories/${category._id}`}>
                      <span
                        className='category-pill__dot'
                        style={{ backgroundColor: category.color || '#481A54' }}
                      />
                      <span>{category.nombre}</span>
                    </Link>
                  )}
                  <span className={`badge badge--${task.prioridad}`}>
                    Prioridad {PRIORITY_LABELS[task.prioridad] || task.prioridad}
                  </span>
                </div>

                {task.fecha_limite && (
                  <span className='entity-card__date'>
                    Vence: {new Date(task.fecha_limite).toLocaleDateString('es-AR')}
                  </span>
                )}

                <div className='entity-card__actions'>
                  <Link className='btn btn--secondary' to={`/tasks/${task._id}`}>
                    <FaEye />
                    <span>Ver</span>
                  </Link>
                  <Link className='btn btn--secondary' to={`/tasks/${task._id}/edit`}>
                    <FaPen />
                    <span>Editar</span>
                  </Link>
                  <button
                    type='button'
                    className='btn btn--danger'
                    onClick={() => setConfirmId(task._id)}
                    disabled={deleting}
                  >
                    <FaTrash />
                    <span>Eliminar</span>
                  </button>
                </div>

                {confirmId === task._id && (
                  <div className='inline-confirm'>
                    <span className='inline-confirm__text'>¿Confirmar eliminación?</span>
                    <div className='inline-confirm__buttons'>
                      <button
                        type='button'
                        className='btn btn--danger'
                        disabled={deleting}
                        onClick={() => handleConfirmDelete(task._id)}
                      >
                        Sí, eliminar
                      </button>
                      <button
                        type='button'
                        className='btn btn--secondary'
                        onClick={() => setConfirmId(null)}
                      >
                        Cancelar
                      </button>
                    </div>
                  </div>
                )}
              </article>
            )
          })}
        </div>
      )}
    </section>
  )
}

export default TasksListScreen
